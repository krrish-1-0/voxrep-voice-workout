import { useCallback, useEffect, useRef, useState } from "react";
import { audioEngine } from "../utils/audioEngine";

const REP_DEBOUNCE_MS = 420;
const CMD_DEBOUNCE_MS = 1000;

const NUMBER_WORDS = new Set([
  // English numbers & common speech-to-text homophones
  "zero", "one", "won", "two", "to", "too", "three", "four", "for", "five", "six", "seven", "eight", "ate", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
  "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "hundred",
  // Hinglish (Romanized Hindi) numbers
  "ek", "do", "teen", "char", "chaar", "paanch", "panch", "chhe", "che", "chhah", "saat", "sat", "aath", "ath", "nau", "no", "das",
  "gyarah", "barah", "terah", "chaudah", "pandrah", "solah", "satrah", "atharah", "unnis", "bees", "pachis", "tees",
  // Devanagari Hindi numbers
  "शून्य", "एक", "दो", "तीन", "चार", "पांच", "पाँच", "छह", "छः", "सात", "आठ", "नौ", "दस",
  "ग्यारह", "बारह", "तेरह", "चौदह", "पंद्रह", "सोलह", "सत्रह", "अठारह", "उन्नीस", "बीस",
  "इक्कीस", "बाईस", "तेईस", "चौबीस", "पच्चीस", "तीस", "चालीस", "पचास",
]);

const REP_TRIGGER_WORDS = new Set([
  // English
  "count", "rep", "up", "next", "done", "plus", "go", "ok", "okay", "yes", "yeah", "yep",
  // Hinglish & Devanagari Hindi
  "haan", "han", "ha", "हाँ", "हां", "गिन", "गिनो", "काउंट", "अगला", "चलो", "बढ़ाओ", "हो",
]);

function normalizeText(raw) {
  // Convert Devanagari digits ०-९ to ASCII 0-9 before stripping punctuation
  const withAsciiDigits = raw.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966));
  return withAsciiDigits
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function useVoiceEngine({
  lang = "en-US",
  workoutStatus,
  exerciseMode,
  onRep,
  onStartResume,
  onPause,
  onRestOrNextSet,
  onAddTime,
  onResetSet,
  onFinishAndSave,
}) {
  const [isListening, setIsListening] = useState(false);
  const [micBlocked, setMicBlocked] = useState(false);
  const [micAlert, setMicAlert] = useState(null);
  const [echoShieldActive, setEchoShieldActive] = useState(false);
  const [transcriptState, setTranscriptState] = useState({
    heard: "Mic off — tap Mic or use controls below",
    action: null,
  });
  const [micBars, setMicBars] = useState(() => new Array(16).fill(0.12));
  const [micVolume, setMicVolume] = useState(0);

  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const isListeningRef = useRef(false);
  const micBlockedRef = useRef(false);
  const restartTimerRef = useRef(null);
  const lastRepTriggerRef = useRef(0);
  const lastCmdTriggerRef = useRef(0);
  const lastInterimTextRef = useRef("");
  const currentLangRef = useRef(lang);

  // Visualizer refs
  const streamRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);

  const latestRef = useRef({
    workoutStatus,
    exerciseMode,
    onRep,
    onStartResume,
    onPause,
    onRestOrNextSet,
    onAddTime,
    onResetSet,
    onFinishAndSave,
  });
  latestRef.current = {
    workoutStatus,
    exerciseMode,
    onRep,
    onStartResume,
    onPause,
    onRestOrNextSet,
    onAddTime,
    onResetSet,
    onFinishAndSave,
  };

  // Monitor echo shield state so UI honestly reflects when TTS is muting mic
  useEffect(() => {
    const id = setInterval(() => {
      setEchoShieldActive(audioEngine.isSpeaking());
    }, 120);
    return () => clearInterval(id);
  }, []);

  const stopVisualizer = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    analyserRef.current = null;
    setMicVolume(0);
    setMicBars(new Array(16).fill(0.12));
  }, []);

  const startVisualizer = useCallback(async () => {
    if (rafRef.current || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = audioEngine.ensureContext();
      if (!ctx) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const norm = Math.min(1, sum / dataArray.length / 85);
        setMicVolume(norm);

        const bars = new Array(16);
        for (let i = 0; i < 16; i++) {
          const bin = dataArray[(i * 2) % dataArray.length] || 0;
          bars[i] = Math.max(0.12, Math.min(1, bin / 210));
        }
        setMicBars(bars);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch {
      // Visualizer optional; SpeechRecognition handles permission alerts
    }
  }, []);

  const processTranscript = useCallback((rawText, isFinal) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    // Echo shield: ignore our own TTS voice coming out of the speaker
    if (audioEngine.isSpeaking()) {
      return;
    }

    const normalized = normalizeText(trimmed);
    if (!normalized) return;

    // Deduplicate only identical consecutive interim updates (never block repeated final words)
    if (!isFinal) {
      if (normalized === lastInterimTextRef.current) return;
      lastInterimTextRef.current = normalized;
    } else {
      lastInterimTextRef.current = "";
    }

    const now = Date.now();
    const words = normalized.split(" ").filter(Boolean);
    const tail = words.slice(-4).join(" ");
    const lastWord = words[words.length - 1] || "";

    const {
      workoutStatus: status,
      exerciseMode: mode,
      onRep: repCb,
      onStartResume: startCb,
      onPause: pauseCb,
      onRestOrNextSet: restCb,
      onAddTime: addTimeCb,
      onResetSet: resetCb,
      onFinishAndSave: finishCb,
    } = latestRef.current;

    let actionLabel = null;

    if (now - lastCmdTriggerRef.current >= CMD_DEBOUNCE_MS) {
      if (
        /\b(next set|rest now|take rest|rest|skip rest)\b/.test(tail) ||
        /(आराम|रेस्ट|अगला सेट|नेक्स्ट सेट)/.test(tail)
      ) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Rest / Next Set";
        restCb();
      } else if (
        /\b(add time|plus ten|plus 10|add 10|ten seconds)\b/.test(tail) ||
        /(दस सेकंड|10 सेकंड|टाइम बढ़ाओ|समय बढ़ाओ)/.test(tail)
      ) {
        lastCmdTriggerRef.current = now;
        actionLabel = "+10s Added";
        addTimeCb(10);
      } else if (
        /\b(stop workout|finish|save workout|save)\b/.test(tail) ||
        /(खत्म|ख़त्म|सेव|फिनिश|समाप्त)/.test(tail)
      ) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Finish & Save";
        finishCb();
      } else if (
        /\b(pause|hold|wait|stop)\b/.test(tail) ||
        /(रुको|रोको|पॉज|ठहरो)/.test(tail)
      ) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Paused";
        pauseCb();
      } else if (
        /\b(start|resume|begin)\b/.test(tail) ||
        /(शुरू|चालू|स्टार्ट|फिर से शुरू)/.test(tail)
      ) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Started / Resumed";
        startCb();
      } else if (/\breset\b/.test(tail) || /(रीसेट|रिसेट|फिर से)/.test(tail)) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Set Reset";
        resetCb();
      }
    }

    if (!actionLabel && (status === "active" || status === "ready") && mode === "reps") {
      const triggerHit =
        /\bplus one\b/.test(tail) ||
        /(एक और|हो गया)/.test(tail) ||
        REP_TRIGGER_WORDS.has(lastWord) ||
        NUMBER_WORDS.has(lastWord) ||
        /^\d+$/.test(lastWord);

      if (triggerHit && now - lastRepTriggerRef.current >= REP_DEBOUNCE_MS) {
        lastRepTriggerRef.current = now;
        lastInterimTextRef.current = "";
        actionLabel = "+1 Rep";
        repCb();
      }
    }

    setTranscriptState({ heard: trimmed, action: actionLabel });
  }, []);

  const ensureRecognition = useCallback(() => {
    if (recognitionRef.current && currentLangRef.current === lang) return recognitionRef.current;

    // Recreate recognizer cleanly if language changed
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    currentLangRef.current = lang;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMicAlert({
        title: "Speech Recognition Unsupported",
        message:
          "This browser does not support Web Speech API. Use Chrome, Edge, or Safari for voice counting — OR turn on the built-in Auto-Pacer or tap buttons!",
      });
      setTranscriptState({ heard: "Voice unsupported — use Auto-Pacer or Tap", action: null });
      return null;
    }

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;

    rec.onstart = () => {
      isListeningRef.current = true;
      micBlockedRef.current = false;
      setIsListening(true);
      setMicBlocked(false);
      setMicAlert(null);
      setTranscriptState((prev) =>
        prev.heard.startsWith("Mic off") ? { heard: "Listening for voice...", action: null } : prev
      );
      startVisualizer();
    };

    rec.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const t = res[0]?.transcript || "";
        if (res.isFinal) finalChunk += t + " ";
        else interim += t + " ";
      }
      if (finalChunk.trim()) {
        processTranscript(finalChunk.trim(), true);
      } else if (interim.trim()) {
        processTranscript(interim.trim(), false);
      }
    };

    rec.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        micBlockedRef.current = true;
        shouldListenRef.current = false;
        isListeningRef.current = false;
        setMicBlocked(true);
        setIsListening(false);
        stopVisualizer();
        setTranscriptState({ heard: "Microphone permission blocked", action: null });
        setMicAlert({
          title: "Microphone Access Blocked",
          message:
            "Allow Microphone in your browser site settings and tap Retry Mic. Meanwhile, Auto-Pacer and Tap Controls work 100% offline.",
        });
      } else if (event.error === "audio-capture") {
        setMicAlert({
          title: "No Microphone Detected",
          message: "No microphone was found on this device. Use Auto-Pacer or Tap Controls below.",
        });
      } else if (event.error === "network") {
        setMicAlert({
          title: "Speech Service Unavailable",
          message:
            "Browser speech recognition requires internet (and Chrome/Edge). Use Auto-Pacer or Tap Controls if offline.",
        });
      }
    };

    rec.onend = () => {
      isListeningRef.current = false;
      setIsListening(false);
      if (shouldListenRef.current && !micBlockedRef.current) {
        clearTimeout(restartTimerRef.current);
        restartTimerRef.current = setTimeout(() => {
          if (shouldListenRef.current && !micBlockedRef.current && !isListeningRef.current) {
            try {
              rec.start();
            } catch {
              // Ignore InvalidStateError
            }
          }
        }, 220);
      } else {
        stopVisualizer();
      }
    };

    recognitionRef.current = rec;
    return rec;
  }, [lang, processTranscript, startVisualizer, stopVisualizer]);

  const startListening = useCallback(() => {
    shouldListenRef.current = true;
    micBlockedRef.current = false;
    setMicBlocked(false);
    const rec = ensureRecognition();
    if (!rec) return;
    if (isListeningRef.current) return;
    try {
      rec.start();
    } catch {
      // Ignore InvalidStateError if already starting
    }
  }, [ensureRecognition]);

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    clearTimeout(restartTimerRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    stopVisualizer();
    isListeningRef.current = false;
    setIsListening(false);
    setTranscriptState({ heard: "Mic off — tap Mic or use Auto-Pacer / Tap", action: null });
  }, [stopVisualizer]);

  // Restart smoothly if user switches language while listening
  useEffect(() => {
    if (shouldListenRef.current && currentLangRef.current !== lang) {
      clearTimeout(restartTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.stop();
        } catch {}
        recognitionRef.current = null;
      }
      isListeningRef.current = false;
      restartTimerRef.current = setTimeout(() => {
        if (shouldListenRef.current && !micBlockedRef.current) {
          startListening();
        }
      }, 150);
    }
  }, [lang, startListening]);

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      clearTimeout(restartTimerRef.current);
      stopVisualizer();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.onend = null;
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, [stopVisualizer]);

  return {
    isListening,
    micBlocked,
    micAlert,
    echoShieldActive,
    dismissMicAlert: () => setMicAlert(null),
    transcriptState,
    setTranscriptState,
    micBars,
    micVolume,
    startListening,
    stopListening,
  };
}
