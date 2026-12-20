/**
 * LocalStorage Progress & Gamification Manager
 * Saves stars, XP, mastered words, skill readiness, and student's "About Me" draft.
 */
(function () {
  const KEY = 'english_hero_progress_v1';

  const LEVELS = [
    { minXp: 0, title: 'מתחיל אמיץ 🌱', next: 50 },
    { minXp: 50, title: 'חוקר מילים 🧭', next: 120 },
    { minXp: 120, title: 'שחקן אנגלית ⚡', next: 220 },
    { minXp: 220, title: 'אלוף Jet 2 🏆', next: 360 },
    { minXp: 360, title: 'מאסטר המבחן 👑', next: 600 },
    { minXp: 600, title: 'כוכב-על באנגלית 🚀', next: 1000 },
  ];

  function defaultState() {
    return {
      stars: 0,
      xp: 0,
      streak: 0,
      bestStreak: 0,
      studentName: '',
      masteredWords: {}, // { [unitId]: { [wordId]: true } }
      skillPoints: {},   // { [unitId]: { picture: 0, fill: 0, qa: 0, listen: 0, reading: 0, writing: 0, exam: 0 } }
      writingDrafts: {}, // { [unitId]: { [fieldId]: value } }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch (e) {
      return defaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save progress:', e);
    }
  }

  window.ProgressStore = {
    getState() {
      return load();
    },

    getLevelInfo() {
      const s = load();
      let current = LEVELS[0];
      for (const lvl of LEVELS) {
        if (s.xp >= lvl.minXp) current = lvl;
      }
      const span = Math.max(1, current.next - current.minXp);
      const pct = Math.min(100, Math.round(((s.xp - current.minXp) / span) * 100));
      return { ...current, xp: s.xp, pct };
    },

    addReward({ stars = 1, xp = 10, unitId = null, skill = null } = {}) {
      const s = load();
      s.stars += stars;
      s.xp += xp;
      s.streak += 1;
      if (s.streak > s.bestStreak) s.bestStreak = s.streak;
      if (unitId && skill) {
        s.skillPoints[unitId] = s.skillPoints[unitId] || {};
        s.skillPoints[unitId][skill] = (s.skillPoints[unitId][skill] || 0) + 1;
      }
      save(s);
      return s;
    },

    resetStreak() {
      const s = load();
      s.streak = 0;
      save(s);
    },

    toggleMastered(unitId, wordId) {
      const s = load();
      s.masteredWords[unitId] = s.masteredWords[unitId] || {};
      if (s.masteredWords[unitId][wordId]) {
        delete s.masteredWords[unitId][wordId];
      } else {
        s.masteredWords[unitId][wordId] = true;
        s.stars += 1;
        s.xp += 5;
      }
      save(s);
      return !!s.masteredWords[unitId][wordId];
    },

    markWordMastered(unitId, wordId) {
      const s = load();
      s.masteredWords[unitId] = s.masteredWords[unitId] || {};
      if (!s.masteredWords[unitId][wordId]) {
        s.masteredWords[unitId][wordId] = true;
        save(s);
      }
    },

    isMastered(unitId, wordId) {
      const s = load();
      return !!(s.masteredWords[unitId] && s.masteredWords[unitId][wordId]);
    },

    getMasteredCount(unitId) {
      const s = load();
      return s.masteredWords[unitId] ? Object.keys(s.masteredWords[unitId]).length : 0;
    },

    getSkillCount(unitId, skill) {
      const s = load();
      return (s.skillPoints[unitId] && s.skillPoints[unitId][skill]) || 0;
    },

    getWritingDraft(unitId) {
      const s = load();
      return s.writingDrafts[unitId] || {};
    },

    saveWritingDraft(unitId, fieldId, value) {
      const s = load();
      s.writingDrafts[unitId] = s.writingDrafts[unitId] || {};
      s.writingDrafts[unitId][fieldId] = value;
      save(s);
    },

    resetAll() {
      save(defaultState());
    },
  };
})();
