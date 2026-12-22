// Procedural Web Audio + Multi-Character Async Speech Synthesis Engine
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientOsc = null;
    this.ambientGain = null;
    this.activeSpeakCancel = null;
    this.voices = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        this.voices = window.speechSynthesis.getVoices() || [];
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.startAmbient();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(muted ? 0 : 0.05, this.ctx.currentTime, 0.1);
    }
    if (muted) {
      this.stopSpeech();
    }
  }

  startAmbient() {
    if (!this.ctx || this.ambientOsc) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = 55;
    osc2.type = 'triangle';
    osc2.frequency.value = 82.4;

    filter.type = 'lowpass';
    filter.frequency.value = 220;

    gain.gain.value = this.muted ? 0 : 0.045;

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc2.start();

    this.ambientOsc = osc;
    this.ambientGain = gain;
  }

  playTone(freq, duration = 0.25, type = 'sine', volume = 0.14) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playFootstep() {
    if (this.muted || !this.ctx) return;
    this.playTone(95 + Math.random() * 25, 0.06, 'triangle', 0.04);
  }

  playInteract() {
    this.init();
    this.playTone(540, 0.1, 'sine', 0.12);
    setTimeout(() => this.playTone(810, 0.16, 'sine', 0.12), 70);
  }

  playCrash() {
    this.init();
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 1.1);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.25);

    this.playTone(920, 0.15, 'square', 0.12);
    setTimeout(() => this.playTone(410, 0.2, 'sawtooth', 0.12), 110);
  }

  playPortal() {
    this.init();
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 1.4);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.65);
  }

  playCountdownTick(urgent = false) {
    if (this.muted || !this.ctx) return;
    this.playTone(urgent ? 880 : 520, 0.07, 'square', urgent ? 0.08 : 0.03);
  }

  pickVoiceForSpeaker(speaker) {
    const enVoices = this.voices.filter((v) => v.lang?.startsWith('en'));
    if (!enVoices.length) return null;

    if (speaker === 'DR. MAYA' || speaker === 'CITIZEN') {
      return (
        enVoices.find((v) => /zira|samantha|victoria|female|google uk english female/i.test(v.name)) ||
        enVoices[Math.min(1, enVoices.length - 1)]
      );
    }
    if (speaker === 'ZERO AI') {
      return (
        enVoices.find((v) => /daniel|george|google uk english male|mark/i.test(v.name)) ||
        enVoices[Math.min(2, enVoices.length - 1)]
      );
    }
    if (speaker === 'NARRATOR') {
      return (
        enVoices.find((v) => /david|daniel|richard|google us english/i.test(v.name)) ||
        enVoices[0]
      );
    }
    // ALEX or RED-EYE ENTITY
    return (
      enVoices.find((v) => /guy|andrew|ryan|alex|david/i.test(v.name)) ||
      enVoices[0]
    );
  }

  stopSpeech() {
    if (this.activeSpeakCancel) {
      this.activeSpeakCancel();
      this.activeSpeakCancel = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  /**
   * Speaks a complete line and resolves ONLY when the voice audio finishes
   * (or after a word-count fallback duration if muted/unavailable).
   */
  speakAsync(text, speaker = 'ALEX') {
    this.stopSpeech();

    const words = text.trim().split(/\s+/).length;
    const fallbackMs = Math.max(2400, words * 420);

    // Distinct character audio cue before speech
    if (!this.muted && this.ctx) {
      if (speaker === 'ZERO AI') {
        this.playTone(620, 0.12, 'sine', 0.08);
        setTimeout(() => this.playTone(880, 0.14, 'sine', 0.06), 80);
      } else if (speaker === 'RED-EYE ENTITY') {
        this.playTone(75, 0.35, 'sawtooth', 0.1);
      } else if (speaker === 'SYSTEM') {
        this.playTone(480, 0.09, 'square', 0.06);
      }
    }

    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return new Promise((resolve) => {
        const t = setTimeout(resolve, fallbackMs);
        this.activeSpeakCancel = () => {
          clearTimeout(t);
          resolve();
        };
      });
    }

    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(safetyTimer);
        this.activeSpeakCancel = null;
        resolve();
      };

      // Safety ceiling in case browser TTS hangs
      const safetyTimer = setTimeout(done, fallbackMs + 4500);
      this.activeSpeakCancel = done;

      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-US';
        const chosen = this.pickVoiceForSpeaker(speaker);
        if (chosen) utter.voice = chosen;

        if (speaker === 'RED-EYE ENTITY') {
          utter.pitch = 0.42;
          utter.rate = 0.82;
        } else if (speaker === 'ZERO AI') {
          utter.pitch = 0.72;
          utter.rate = 0.92;
        } else if (speaker === 'NARRATOR') {
          utter.pitch = 0.88;
          utter.rate = 0.9;
        } else if (speaker === 'DR. MAYA' || speaker === 'CITIZEN') {
          utter.pitch = 1.22;
          utter.rate = 1.0;
        } else if (speaker === 'SYSTEM') {
          utter.pitch = 0.95;
          utter.rate = 1.02;
        } else {
          // ALEX
          utter.pitch = 1.04;
          utter.rate = 0.98;
        }

        utter.onend = done;
        utter.onerror = done;
        window.speechSynthesis.speak(utter);
      } catch {
        // Fallback if speechSynthesis throws
        setTimeout(done, fallbackMs);
      }
    });
  }

  speak(text, speaker = 'ZERO AI') {
    this.speakAsync(text, speaker);
  }
}

export const soundEngine = new SoundEngine();
