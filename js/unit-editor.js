/**
 * Flexible Unit Editor & Importer (For Future Exams — Unit 2, Unit 3, etc.)
 * Parents can paste a simple word list and Q&A list right in the app,
 * play & print immediately, or download a ready-to-commit data/unit-X.js file for GitHub Pages!
 */
(function () {
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseWordsText(text) {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    return lines.map((line, idx) => {
      // Support: "word - תרגום - 🐶" or "word | תרגום | 🐶" or "word = תרגום"
      const parts = line.split(/\s*(?:\||-|=)\s*/);
      return {
        id: 'cw' + (idx + 1),
        en: (parts[0] || '').trim(),
        he: (parts[1] || parts[0] || '').trim(),
        emoji: (parts[2] || '📘').trim(),
        part: 1,
        page: '',
        example: '',
      };
    }).filter((w) => w.en);
  }

  function parseQAText(text) {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    return lines.map((line, idx) => {
      const parts = line.split(/\s*\|\s*/);
      return {
        id: 'cqa' + (idx + 1),
        part: 1,
        q: (parts[0] || '').trim(),
        a: (parts[1] || '').trim(),
        heQ: '',
        heA: '',
      };
    }).filter((p) => p.q && p.a);
  }

  function autoBuildFillBlanks(words) {
    if (words.length < 4) return [];
    return words.slice(0, 12).map((w, idx) => {
      const distractors = words
        .filter((x) => x.id !== w.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((x) => x.en);
      return {
        id: 'cfb' + (idx + 1),
        part: 1,
        before: 'The English word for "' + w.he + '" is',
        after: '.',
        answer: w.en,
        options: [w.en, ...distractors],
        heHint: w.he,
      };
    });
  }

  window.UnitEditor = {
    open(app) {
      const modal = document.getElementById('unitEditorModal');
      const customUnits = window.UnitRegistry.getCustomUnits();

      modal.innerHTML = `
        <div class="modal-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h2 style="margin:0;">➕ הוספה וניהול פרקים למבחנים הבאים</h2>
            <button class="icon-btn" id="closeUnitModal">✕ סגור</button>
          </div>
          <p style="color:var(--text-muted);margin-top:0;">
            האתר בנוי בצורה מודולרית! כאן אפשר להוסיף בקלות פרק חדש (למשל <strong>Jet 2 – Unit 2</strong>) למבחן הבא.
            כל המשחקים ודפי ההדפסה יעבדו עליו מיד, ואפשר גם להוריד קובץ <code>.js</code> ולהעלות ל-GitHub כדי שיישמר לכל המשפחה.
          </p>

          <div class="form-group">
            <label>שם הפרק החדש (למשל: Jet 2 – Unit 2)</label>
            <input id="newUnitTitle" type="text" placeholder="Jet 2 – Unit 2" />
          </div>
          <div class="form-group">
            <label>תיאור קצר / תאריך מבחן (אופציונלי)</label>
            <input id="newUnitSub" type="text" placeholder="פרק 2: הכנה למבחן באנגלית" />
          </div>
          <div class="form-group">
            <label>רשימת מילים (שורה לכל מילה בפורמט: <code>english - עברית - אימוג׳י</code>)</label>
            <textarea id="newUnitWords" rows="6" dir="auto" placeholder="dog - כלב - 🐶&#10;cat - חתול - 🐱&#10;sun - שמש - ☀️&#10;rain - גשם - 🌧️"></textarea>
          </div>
          <div class="form-group">
            <label>שאלות ותשובות (אופציונלי, שורה לכל זוג בפורמט: <code>שאלה באנגלית | תשובה באנגלית</code>)</label>
            <textarea id="newUnitQA" rows="3" dir="ltr" placeholder="What color is the sun? | The sun is yellow."></textarea>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            <button class="btn btn-primary" id="saveNewUnitBtn">💾 שמור פרק והפעל מיד</button>
            <button class="btn btn-soft" id="exportCurrentUnitBtn">⬇️ הורד קובץ JS של הפרק הנוכחי (ל-GitHub)</button>
          </div>

          ${
            customUnits.length
              ? `<hr style="margin:20px 0;border:none;border-top:2px solid var(--border);"/>
                 <h3 style="margin:0 0 10px;">פרקים מותאמים ששמורים במכשיר זה:</h3>
                 <div style="display:flex;flex-direction:column;gap:8px;">
                   ${customUnits
                     .map(
                       (u) => `
                     <div style="display:flex;justify-content:space-between;align-items:center;background:var(--surface-soft);padding:10px 14px;border-radius:12px;border:1.5px solid var(--border);">
                       <strong>${esc(u.title)} (${(u.words || []).length} מילים)</strong>
                       <div style="display:flex;gap:8px;">
                         <button class="icon-btn" data-dl-unit="${esc(u.id)}">⬇️ הורד JS</button>
                         <button class="icon-btn" style="color:var(--red);" data-del-unit="${esc(u.id)}">🗑️ מחק</button>
                       </div>
                     </div>`
                     )
                     .join('')}
                 </div>`
              : ''
          }
        </div>
      `;

      modal.classList.add('open');

      modal.querySelector('#closeUnitModal').addEventListener('click', () => modal.classList.remove('open'));
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });

      const downloadJs = (unitObj) => {
        const content = window.UnitRegistry.exportUnitAsJsFile(unitObj);
        const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${unitObj.id}.js`;
        a.click();
        URL.revokeObjectURL(url);
      };

      modal.querySelector('#exportCurrentUnitBtn').addEventListener('click', () => {
        downloadJs(app.getCurrentUnit());
      });

      modal.querySelector('#saveNewUnitBtn').addEventListener('click', () => {
        const title = modal.querySelector('#newUnitTitle').value.trim();
        const subtitle = modal.querySelector('#newUnitSub').value.trim();
        const words = parseWordsText(modal.querySelector('#newUnitWords').value);
        const qaPairs = parseQAText(modal.querySelector('#newUnitQA').value);

        if (!title || words.length < 2) {
          alert('נא להזין שם פרק ולפחות 2 מילים (בפורמט: word - תרגום).');
          return;
        }

        const slug = 'custom-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-4);
        const newUnit = {
          id: slug,
          title,
          subtitle: subtitle || 'פרק מותאם אישית להכנה למבחן',
          badge: 'פרק חדש ✨',
          parts: [{ id: 1, name: 'Part 1', pages: '', hebrewTitle: 'אוצר המילים של הפרק', color: '#4F46E5' }],
          words,
          fillBlanks: autoBuildFillBlanks(words),
          qaPairs,
          listeningSentences: [],
          readingPassages: [],
          writingTemplate: window.UnitRegistry.getUnitById('jet2-unit-1')?.writingTemplate || null,
        };

        window.UnitRegistry.addOrUpdateCustomUnit(newUnit);
        modal.classList.remove('open');
        app.selectUnit(newUnit.id);
      });

      modal.querySelectorAll('[data-dl-unit]').forEach((b) => {
        b.addEventListener('click', () => {
          const u = window.UnitRegistry.getUnitById(b.dataset.dlUnit);
          if (u) downloadJs(u);
        });
      });

      modal.querySelectorAll('[data-del-unit]').forEach((b) => {
        b.addEventListener('click', () => {
          if (confirm('למחוק את הפרק המותאם הזה?')) {
            window.UnitRegistry.deleteCustomUnit(b.dataset.delUnit);
            modal.classList.remove('open');
            app.selectUnit(window.UnitRegistry.getAllUnits()[0].id);
          }
        });
      });
    },
  };
})();
