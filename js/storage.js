/**
 * LocalStorage progress manager.
 * Tracks stars, XP, mastered words, per-skill hits/misses, per-word hits/misses,
 * practice days, unlocked badges and a parent-defined real-world prize goal.
 * Everything feeds the Prizes page and the "My Summary" (Wrapped) story.
 */
(function () {
  const KEY = 'english_hero_progress_v1';

  const LEVELS = [
    { minXp: 0, title: 'מתחיל אמיץ', next: 50 },
    { minXp: 50, title: 'חוקר מילים', next: 120 },
    { minXp: 120, title: 'שחקן אנגלית', next: 220 },
    { minXp: 220, title: 'אלוף Jet 2', next: 360 },
    { minXp: 360, title: 'מאסטר המבחן', next: 600 },
    { minXp: 600, title: 'כוכב-על באנגלית', next: 1000 },
  ];

  function today() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  }

  function defaultState() {
    return {
      stars: 0,
      xp: 0,
      streak: 0,
      bestStreak: 0,
      studentName: '',
      masteredWords: {}, // { unitId: { wordId: true } }
      skillPoints: {},   // hits per skill   { unitId: { skill: n } }
      skillMisses: {},   // misses per skill { unitId: { skill: n } }
      wordHits: {},      // { unitId: { wordId: n } }
      wordMisses: {},    // { unitId: { wordId: n } }
      days: {},          // { 'YYYY-MM-DD': true }
      badges: {},        // { badgeId: 'YYYY-MM-DD' }
      prizeGoal: null,   // { label, target, base }
      writingDrafts: {},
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

  function bump(obj, a, b, by = 1) {
    obj[a] = obj[a] || {};
    obj[a][b] = (obj[a][b] || 0) + by;
  }

  // word may be a word id ("w12") or the English text ("have")
  function resolveWordId(unitId, word) {
    if (!word) return null;
    const unit = window.UnitRegistry && window.UnitRegistry.getUnitById(unitId);
    if (!unit || !unit.words) return null;
    const lower = String(word).toLowerCase();
    const hit = unit.words.find((w) => w.id === word || w.en.toLowerCase() === lower);
    return hit ? hit.id : null;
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

    addReward({ stars = 1, xp = 10, unitId = null, skill = null, word = null } = {}) {
      const s = load();
      s.stars += stars;
      s.xp += xp;
      s.streak += 1;
      if (s.streak > s.bestStreak) s.bestStreak = s.streak;
      s.days[today()] = true;
      if (unitId && skill) bump(s.skillPoints, unitId, skill);
      const wid = unitId ? resolveWordId(unitId, word) : null;
      if (wid) bump(s.wordHits, unitId, wid);
      save(s);
      return s;
    },

    recordMiss({ unitId = null, skill = null, word = null } = {}) {
      const s = load();
      s.streak = 0;
      s.days[today()] = true;
      if (unitId && skill) bump(s.skillMisses, unitId, skill);
      const wid = unitId ? resolveWordId(unitId, word) : null;
      if (wid) bump(s.wordMisses, unitId, wid);
      save(s);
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
        s.days[today()] = true;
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

    getTotalMastered() {
      const s = load();
      return Object.values(s.masteredWords).reduce((n, u) => n + Object.keys(u).length, 0);
    },

    getSkillCount(unitId, skill) {
      const s = load();
      return (s.skillPoints[unitId] && s.skillPoints[unitId][skill]) || 0;
    },

    getSkillTotal(skill) {
      const s = load();
      return Object.values(s.skillPoints).reduce((n, u) => n + (u[skill] || 0), 0);
    },

    getDaysCount() {
      return Object.keys(load().days).length;
    },

    setStudentName(name) {
      const s = load();
      s.studentName = String(name || '').trim().slice(0, 20);
      save(s);
    },

    // Badges ------------------------------------------------
    unlockBadge(id) {
      const s = load();
      if (s.badges[id]) return false;
      s.badges[id] = today();
      save(s);
      return true;
    },

    // Parent prize goal -------------------------------------
    setPrizeGoal(label, target) {
      const s = load();
      s.prizeGoal = { label: String(label).trim().slice(0, 40), target: Math.max(1, Number(target) || 50), base: s.stars };
      save(s);
    },

    clearPrizeGoal() {
      const s = load();
      s.prizeGoal = null;
      save(s);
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
