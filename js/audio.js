/**
 * Audio & Speech Engine
 * - Uses Web Speech API (speechSynthesis) for clear English pronunciation (normal & slow speed)
 * - Uses Web Audio API for gentle, kid-friendly game sound effects (zero external MP3 files needed!)
 */
(function () {
  let muted = localStorage.getItem('english_hero_muted') === '1';
  let audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function pickEnglishVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    // Prefer friendly clear US/UK English voices
    const preferred = [
      (v) => /en[-_]US/i.test(v.lang) && /Google|Samantha|Jenny|Aria|Zira|David/i.test(v.name),
      (v) => /en[-_]GB/i.test(v.lang) && /Google|Libby|Sonia/i.test(v.name),
      (v) => /en[-_]US/i.test(v.lang),
      (v) => /^en/i.test(v.lang),
    ];
    for (const fn of preferred) {
      const found = voices.find(fn);
      if (found) return found;
    }
    return null;
  }

  // Warm up voices list
  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.12, delay = 0) {
    if (muted) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {
      // Ignore audio errors
    }
  }

  window.AudioEngine = {
    isMuted() {
      return muted;
    },

    toggleMute() {
      muted = !muted;
      localStorage.setItem('english_hero_muted', muted ? '1' : '0');
      return muted;
    },

    speak(text, { slow = false, onEnd = null } = {}) {
      if (!('speechSynthesis' in window) || !text) {
        if (onEnd) onEnd();
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voice = pickEnglishVoice();
        if (voice) utter.voice = voice;
        utter.lang = voice ? voice.lang : 'en-US';
        utter.rate = slow ? 0.65 : 0.92;
        utter.pitch = 1.03;
        if (onEnd) {
          utter.onend = onEnd;
          utter.onerror = onEnd;
        }
        window.speechSynthesis.speak(utter);
      } catch (e) {
        if (onEnd) onEnd();
      }
    },

    stopSpeech() {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    },

    playCorrect() {
      playTone(523.25, 0.12, 'triangle', 0.14, 0); // C5
      playTone(659.25, 0.12, 'triangle', 0.14, 0.09); // E5
      playTone(783.99, 0.22, 'triangle', 0.15, 0.18); // G5
    },

    playWrong() {
      playTone(260, 0.15, 'sine', 0.12, 0);
      playTone(215, 0.22, 'sine', 0.12, 0.12);
    },

    playClick() {
      playTone(640, 0.05, 'sine', 0.06, 0);
    },

    // Small cheerful chirp that plays after the fanfare when a game is finished
    playSmile() {
      playTone(880, 0.09, 'square', 0.05, 0.55);
      playTone(1174.7, 0.09, 'square', 0.05, 0.66);
      playTone(1568, 0.18, 'square', 0.05, 0.77);
    },

    playFanfare() {
      playTone(523.25, 0.12, 'triangle', 0.15, 0);
      playTone(659.25, 0.12, 'triangle', 0.15, 0.1);
      playTone(783.99, 0.12, 'triangle', 0.15, 0.2);
      playTone(1046.5, 0.35, 'triangle', 0.18, 0.3);
    },
  };
})();
