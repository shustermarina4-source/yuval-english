/**
 * Unit Registry — Modular system for loading built-in units (data/unit-*.js)
 * and parent-created custom units saved in localStorage.
 *
 * To add a new permanent unit for future exams:
 * 1. Create a new file e.g. data/unit-2.js calling window.registerUnit({ ... })
 * 2. Include <script src="data/unit-2.js"></script> in index.html
 * OR use the built-in "ניהול פרקים" button inside the app to create & export it!
 */
(function () {
  const CUSTOM_UNITS_KEY = 'english_hero_custom_units_v1';

  window.BUILTIN_UNITS = window.BUILTIN_UNITS || [];

  window.registerUnit = function (unitObj) {
    const idx = window.BUILTIN_UNITS.findIndex((u) => u.id === unitObj.id);
    if (idx >= 0) {
      window.BUILTIN_UNITS[idx] = unitObj;
    } else {
      window.BUILTIN_UNITS.push(unitObj);
    }
  };

  window.UnitRegistry = {
    getCustomUnits() {
      try {
        const raw = localStorage.getItem(CUSTOM_UNITS_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        console.warn('Failed to parse custom units:', e);
        return [];
      }
    },

    saveCustomUnits(units) {
      localStorage.setItem(CUSTOM_UNITS_KEY, JSON.stringify(units));
    },

    addOrUpdateCustomUnit(unit) {
      const units = this.getCustomUnits();
      const idx = units.findIndex((u) => u.id === unit.id);
      if (idx >= 0) {
        units[idx] = unit;
      } else {
        units.push(unit);
      }
      this.saveCustomUnits(units);
      return unit;
    },

    deleteCustomUnit(unitId) {
      const units = this.getCustomUnits().filter((u) => u.id !== unitId);
      this.saveCustomUnits(units);
    },

    getAllUnits() {
      const builtIn = window.BUILTIN_UNITS || [];
      const custom = this.getCustomUnits();
      // Custom unit with same id overrides built-in if edited
      const map = new Map();
      builtIn.forEach((u) => map.set(u.id, { ...u, isBuiltIn: true }));
      custom.forEach((u) => map.set(u.id, { ...u, isCustom: true }));
      return Array.from(map.values());
    },

    getUnitById(id) {
      const all = this.getAllUnits();
      return all.find((u) => u.id === id) || all[0] || null;
    },

    exportUnitAsJsFile(unit) {
      const clean = { ...unit };
      delete clean.isBuiltIn;
      delete clean.isCustom;
      return `// Auto-generated unit file — drop into data/ and include in index.html\nwindow.registerUnit(${JSON.stringify(clean, null, 2)});\n`;
    },
  };
})();
