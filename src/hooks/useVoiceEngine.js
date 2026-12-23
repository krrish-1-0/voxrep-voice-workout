import { useCallback, useEffect, useRef, useState } from "react";
import { audioEngine } from "../utils/audioEngine";

const REP_DEBOUNCE_MS = 450;
const CMD_DEBOUNCE_MS = 1100;

const NUMBER_WORDS = new Set([
  "zero", "one", "won", "two", "to", "too", "three", "four", "for", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
  "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "hundred",
  "ek", "do", "teen", "char", "paanch", "chhe", "saat", "aath", "nau", "das",
]);

const REP_TRIGGER_WORDS = new Set(["count", "rep", "up", "next", "done", "plus", "go", "ok", "okay", "haan"]);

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
  const lastInterimSigRef = useRef("");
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
    }, 150);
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
    const text = rawText.toLowerCase().trim();
    if (!text) return;

    // Echo shield: ignore our own TTS voice coming out of the speaker
    if (audioEngine.isSpeaking()) {
      return;
    }

    // Deduplicate identical interim phrase repeats
    const sig = `${isFinal ? "F" : "I"}:${text}`;
    if (!isFinal && sig === lastInterimSigRef.current) return;
    lastInterimSigRef.current = sig;

    const now = Date.now();
    const normalized = text.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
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
      if (/\b(next set|rest now|take rest|rest)\b/.test(tail)) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Rest / Next Set";
        restCb();
      } else if (/\b(add time|plus ten|plus 10|add 10)\b/.test(tail)) {
        lastCmdTriggerRef.current = now;
        actionLabel = "+10s Added";
        addTimeCb(10);
      } else if (/\b(stop workout|finish|save workout|save)\b/.test(tail)) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Finish & Save";
        finishCb();
      } else if (/\b(pause|hold|wait|stop)\b/.test(tail)) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Paused";
        pauseCb();
      } else if (/\b(start|resume|begin)\b/.test(tail)) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Started / Resumed";
        startCb();
      } else if (/\breset\b/.test(tail)) {
        lastCmdTriggerRef.current = now;
        actionLabel = "Set Reset";
        resetCb();
      }
    }

    if (!actionLabel && (status === "active" || status === "ready") && mode === "reps") {
      // Only trigger rep on final chunk OR explicit single clear trigger word
      const triggerHit =
        /\bplus one\b/.test(tail) ||
        REP_TRIGGER_WORDS.has(lastWord) ||
        NUMBER_WORDS.has(lastWord) ||
        /^\d+$/.test(lastWord);

      if (triggerHit && now - lastRepTriggerRef.current >= REP_DEBOUNCE_MS) {
        lastRepTriggerRef.current = now;
        lastInterimSigRef.current = "";
        actionLabel = "+1 Rep";
        repCb();
      }
    }

    setTranscriptState({ heard: rawText, action: actionLabel });
  }, []);

  const ensureRecognition = useCallback(() => {
    if (recognitionRef.current && currentLangRef.current === lang) return recognitionRef.current;

    // Recreate recognizer cleanly if language changed
    if (recognitionRef.current) {
      try {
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
    if (shouldListenRef.current && isListeningRef.current && currentLangRef.current !== lang) {
      stopListening();
      setTimeout(() => startListening(), 150);
    }
  }, [lang, startListening, stopListening]);

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      clearTimeout(restartTimerRef.current);
      stopVisualizer();
      if (recognitionRef.current) {
        try {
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
