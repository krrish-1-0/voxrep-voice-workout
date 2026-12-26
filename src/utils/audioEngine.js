class AudioEngine {
  constructor() {
    this.ctx = null;
    this.speakingUntil = 0; // TTS Echo Shield timestamp
  }

  ensureContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  vibrate(pattern) {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }

  isSpeaking() {
    const now = Date.now();
    if (now < this.speakingUntil) return true;
    // Guard against Chrome's speechSynthesis.speaking getting stuck true indefinitely
    if (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      window.speechSynthesis.speaking &&
      now < this.speakingUntil + 2500
    ) {
      return true;
    }
    return false;
  }

  playTone(audioMode, freq, duration = 0.09, type = "sine", volume = 0.18, delay = 0) {
    if (audioMode === "mute") return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  playRepChime(audioMode) {
    this.playTone(audioMode, 880, 0.07, "triangle", 0.18);
    this.playTone(audioMode, 1320, 0.09, "sine", 0.14, 0.045);
    this.vibrate(25);
  }

  playUndoChime(audioMode) {
    this.playTone(audioMode, 420, 0.08, "sine", 0.14);
    this.playTone(audioMode, 320, 0.1, "sine", 0.12, 0.05);
    this.vibrate(15);
  }

  playTick(audioMode) {
    this.playTone(audioMode, 620, 0.06, "sine", 0.13);
  }

  playGoChime(audioMode) {
    this.playTone(audioMode, 587.33, 0.09, "triangle", 0.2, 0);
    this.playTone(audioMode, 880, 0.16, "triangle", 0.24, 0.09);
    this.vibrate([35, 30, 45]);
  }

  playRestChime(audioMode) {
    this.playTone(audioMode, 660, 0.1, "sine", 0.18, 0);
    this.playTone(audioMode, 523.25, 0.16, "sine", 0.18, 0.1);
    this.vibrate([40, 40, 40]);
  }

  playCompleteChime(audioMode) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(audioMode, n, 0.18, "triangle", 0.2, idx * 0.09);
    });
    this.vibrate([60, 40, 60, 40, 120]);
  }

  speak(audioMode, text, interrupt = false, lang = "en-US") {
    if (audioMode !== "voice_beep") return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      if (interrupt) window.speechSynthesis.cancel();
      const str = String(text);
      const utter = new SpeechSynthesisUtterance(str);
      utter.lang = lang || "en-US";
      utter.rate = 1.18;
      utter.pitch = 1.0;
      utter.volume = 0.92;

      // Dynamic Echo Shield sized to utterance length so rapid spoken reps are never dropped
      const estDurationMs = Math.min(1150, Math.max(380, str.length * 42));
      this.speakingUntil = Date.now() + estDurationMs;
      const clearShield = () => {
        this.speakingUntil = Date.now() + 220;
      };
      utter.onend = clearShield;
      utter.onerror = clearShield;

      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore TTS errors on restricted devices
    }
  }

  stopSpeaking() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    this.speakingUntil = 0;
  }
}

export const audioEngine = new AudioEngine();
