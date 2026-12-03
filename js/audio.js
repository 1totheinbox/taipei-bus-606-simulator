/**
 * Speech synthesis (zh-TW TTS) and Web Audio API sound effects
 * for the Taipei Bus 606 simulator. Zero external dependencies.
 */

export class AudioManager {
  constructor() {
    this.ttsEnabled = true;
    this.lastSpokenText = '';
    this._audioCtx = null;
    this._preferredVoice = null;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      this._resolvePreferredVoice();
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', () => {
          this._resolvePreferredVoice();
        });
      }
    }
  }

  /**
   * Enable or disable automatic TTS speech.
   * @param {boolean} enabled
   */
  setTtsEnabled(enabled) {
    this.ttsEnabled = Boolean(enabled);
    if (!this.ttsEnabled) {
      this.stopSpeech();
    }
  }

  /**
   * Speak Traditional Chinese text via Web Speech API.
   * Always records lastSpokenText so explicit replay() works.
   *
   * @param {string} text
   * @param {{ interrupt?: boolean, rate?: number, pitch?: number }} [options]
   * @returns {boolean}
   */
  speak(text, { interrupt = true, rate = 0.88, pitch = 1.0 } = {}) {
    if (typeof text !== 'string') return false;
    const cleaned = text.trim();
    if (!cleaned) return false;

    this.lastSpokenText = cleaned;

    if (!this.ttsEnabled) {
      return false;
    }

    return this._speakNow(cleaned, { interrupt, rate, pitch });
  }

  /**
   * Replay the last spoken instruction when the user explicitly clicks "再聽一次".
   * Plays if lastSpokenText exists even when auto-TTS is toggled off.
   *
   * @returns {boolean}
   */
  replay() {
    if (!this.lastSpokenText) return false;
    return this._speakNow(this.lastSpokenText, {
      interrupt: true,
      rate: 0.88,
      pitch: 1.0
    });
  }

  /**
   * Immediately stop any ongoing speech synthesis.
   */
  stopSpeech() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore browser speechSynthesis errors
    }
  }

  /**
   * Synthesized Taipei EasyCard "嗶！" (~2400Hz crisp ~130ms beep).
   */
  playCardBeep() {
    const ctx = this._getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.13;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(4800, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.006);
    gain.gain.setValueAtTime(0.24, now + duration - 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    harmonicGain.gain.setValueAtTime(0.0001, now);
    harmonicGain.gain.linearRampToValueAtTime(0.04, now + 0.006);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    gain.connect(ctx.destination);
    harmonicGain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.02);
    harmonic.stop(now + duration + 0.02);
  }

  /**
   * Synthesized Taipei bus "噹—" stop-bell chime (warm metallic bell with ~0.9s decay).
   */
  playStopBell() {
    const ctx = this._getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const fundamental = 1046.5; // C6 metallic bell
    const partials = [
      { ratio: 1.0, amp: 0.24, decay: 0.92 },
      { ratio: 2.0, amp: 0.11, decay: 0.65 },
      { ratio: 2.756, amp: 0.075, decay: 0.48 },
      { ratio: 4.07, amp: 0.04, decay: 0.3 }
    ];

    partials.forEach(({ ratio, amp, decay }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * ratio, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + decay + 0.03);
    });
  }

  /**
   * Pleasant rising success chime (C5 -> E5 -> G5).
   */
  playSuccess() {
    const ctx = this._getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.095;
      const dur = idx === notes.length - 1 ? 0.36 : 0.2;
      this._playTone(ctx, freq, start, dur, 0.18, 'triangle');
    });
  }

  /**
   * Soft, warm, non-punitive two-tone nudge (never a harsh buzzer).
   */
  playGentleHint() {
    const ctx = this._getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Warm gentle interval: E4 -> D4
    this._playTone(ctx, 329.63, now, 0.18, 0.12, 'sine');
    this._playTone(ctx, 293.66, now + 0.14, 0.24, 0.11, 'sine');
  }

  /**
   * Joyful short celebration fanfare chord sequence.
   */
  playCelebration() {
    const ctx = this._getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Rising arpeggio: C5 -> E5 -> G5 -> C6
    const melody = [
      { freq: 523.25, offset: 0.0, dur: 0.18, amp: 0.16 },
      { freq: 659.25, offset: 0.1, dur: 0.18, amp: 0.16 },
      { freq: 783.99, offset: 0.2, dur: 0.18, amp: 0.16 },
      { freq: 1046.5, offset: 0.3, dur: 0.52, amp: 0.2 }
    ];

    melody.forEach(({ freq, offset, dur, amp }) => {
      this._playTone(ctx, freq, now + offset, dur, amp, 'triangle');
    });

    // Warm sustaining C-major triad underneath the final note
    const chordStart = now + 0.3;
    [523.25, 659.25, 783.99].forEach((freq) => {
      this._playTone(ctx, freq, chordStart, 0.55, 0.09, 'sine');
    });
  }

  /**
   * Internal helper to speak via Web Speech API.
   */
  _speakNow(text, { interrupt = true, rate = 0.88, pitch = 1.0 } = {}) {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      !window.speechSynthesis ||
      typeof window.SpeechSynthesisUtterance === 'undefined'
    ) {
      return false;
    }

    try {
      const synth = window.speechSynthesis;
      if (interrupt) {
        synth.cancel();
      }

      if (!this._preferredVoice) {
        this._resolvePreferredVoice();
      }

      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-TW';
      utterance.rate = rate;
      utterance.pitch = pitch;
      if (this._preferredVoice) {
        utterance.voice = this._preferredVoice;
      }

      synth.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Pick the best available Traditional Chinese (zh-TW) voice.
   */
  _resolvePreferredVoice() {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !window.speechSynthesis) {
        return null;
      }
      const voices = window.speechSynthesis.getVoices();
      if (!Array.isArray(voices) || voices.length === 0) {
        return null;
      }

      const exactTw = voices.filter((v) =>
        typeof v.lang === 'string' && v.lang.toLowerCase().replace('_', '-') === 'zh-tw'
      );
      if (exactTw.length > 0) {
        this._preferredVoice =
          exactTw.find((v) => /mei-?jia|google|microsoft|hsiaochen|yating/i.test(v.name || '')) ||
          exactTw[0];
        return this._preferredVoice;
      }

      const hant = voices.find((v) =>
        typeof v.lang === 'string' && /zh[-_](hant|hk|tw)/i.test(v.lang)
      );
      if (hant) {
        this._preferredVoice = hant;
        return this._preferredVoice;
      }

      const anyZh = voices.find((v) => typeof v.lang === 'string' && /^zh/i.test(v.lang));
      this._preferredVoice = anyZh || null;
      return this._preferredVoice;
    } catch {
      return null;
    }
  }

  /**
   * Lazy-initialize and resume Web Audio API AudioContext on user gesture.
   */
  _getAudioContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      if (!this._audioCtx) {
        this._audioCtx = new AudioCtx();
      }
      if (this._audioCtx.state === 'suspended') {
        this._audioCtx.resume().catch(() => {});
      }
      return this._audioCtx;
    } catch {
      return null;
    }
  }

  /**
   * Play a single smoothed oscillator tone.
   */
  _playTone(ctx, freq, startTime, duration, peakGain, type = 'sine') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    const attack = Math.min(0.015, duration * 0.25);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }
}

export const audioManager = new AudioManager();
