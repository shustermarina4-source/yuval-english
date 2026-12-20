/**
 * Printable Worksheet Center (A4 Print-Ready Sheets!)
 * Supports:
 * 1. Vocabulary Dictionary Sheet (with Hebrew OR blank for self-testing/dictation)
 * 2. Picture Match + Sentence Word Bank Worksheet
 * 3. Q&A Matching Worksheet (draw lines)
 * 4. Reading Comprehension Worksheet (story + MC + T/F + Missing word)
 * 5. Writing "About Me" Worksheet (lined template + word bank)
 * 6. Full Exam Practice Pack (All sections combined!)
 */
(function () {
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.PrintCenter = {
    render(container, unit, opts = {}) {
      let sheetType = opts.printType || 'vocab'; // vocab | mixed | qa | reading | writing | fullpack
      let showTranslations = true;
      let selectedPart = 'all';
      let readingIdx = 0;
      let seed = 1;

      const filterPart = (arr) => {
        if (!arr) return [];
        if (selectedPart === 'all') return arr;
        const f = arr.filter((x) => x.part === selectedPart);
        return f.length ? f : arr;
      };

      const renderHeader = (subtitle) => `
        <div class="sheet-header">
          <div>
            <h2>${esc(unit.title)} — ${esc(subtitle)}</h2>
            <div style="font-size:0.88rem;color:#475569;">${esc(unit.subtitle || '')}</div>
          </div>
          <div class="sheet-meta-fields">
            <span>שם: _______________</span>
            <span>תאריך: __________</span>
          </div>
        </div>
      `;

      const buildVocabSection = () => {
        const words = filterPart(unit.words);
        const half = Math.ceil(words.length / 2);
        const colA = words.slice(0, half);
        const colB = words.slice(half);

        const makeTable = (rows) => `
          <table class="print-vocab-table">
            <thead>
              <tr>
                <th style="width:22%;">חלק / עמ׳</th>
                <th style="width:38%;">English</th>
                <th style="width:40%;">${showTranslations ? 'פירוש בעברית' : 'תרגום (למילוי עצמי)'}</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (w) => `
                <tr>
                  <td>P.${w.part || 1}${w.page ? ' (' + esc(w.page) + ')' : ''}</td>
                  <td class="en-text" style="font-weight:700;font-size:1.05rem;">${esc(w.en)}</td>
                  <td>${showTranslations ? esc(w.he) : ''}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        `;

        return `
          <div class="sheet-section">
            <h3 class="sheet-section-title">📚 רשימת אוצר המילים (${words.length} מילים)</h3>
            <div class="print-vocab-grid-2col">
              <div>${makeTable(colA)}</div>
              <div>${colB.length ? makeTable(colB) : ''}</div>
            </div>
          </div>
        `;
      };

      const buildPictureAndFillSection = () => {
        const picWords = shuffle(filterPart(unit.words)).slice(0, 8);
        const bankForPics = shuffle(picWords.map((w) => w.en));

        const fills = shuffle(filterPart(unit.fillBlanks || [])).slice(0, 8);
        const bankForFills = shuffle(fills.map((f) => f.answer));

        return `
          <div class="sheet-section">
            <h3 class="sheet-section-title">1א. אוצר מילים: כתבו את המילה המתאימה מתחת לכל תמונה (ממחסן המילים)</h3>
            <div class="print-wordbank-box en-text">
              ${bankForPics.map((w) => `<span>${esc(w)}</span>`).join(' • ')}
            </div>
            <div class="print-pic-grid">
              ${picWords
                .map(
                  (w) => `
                <div class="print-pic-card">
                  <div class="print-pic-emoji">${w.emoji || '📘'}</div>
                  <div style="font-size:0.82rem;color:#475569;">${esc(w.he)}</div>
                  <div class="print-write-line"></div>
                </div>`
                )
                .join('')}
            </div>
          </div>

          <div class="sheet-section">
            <h3 class="sheet-section-title">1ב. השלמת משפטים: השלימו כל משפט בעזרת מחסן המילים</h3>
            <div class="print-wordbank-box en-text">
              ${bankForFills.map((w) => `<span>${esc(w)}</span>`).join(' • ')}
            </div>
            <ol class="print-sentence-list en-text">
              ${fills
                .map((f) => `<li>${esc(f.before)} ________________ ${esc(f.after)}</li>`)
                .join('')}
            </ol>
          </div>
        `;
      };

      const buildQASection = () => {
        const pairs = shuffle(filterPart(unit.qaPairs || [])).slice(0, 8);
        const answers = shuffle(pairs);
        const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        return `
          <div class="sheet-section">
            <h3 class="sheet-section-title">2. התאמת שאלות ותשובות: מתחו קו (או כתבו אות) בין כל שאלה לתשובה המתאימה</h3>
            <table class="print-qa-table en-text">
              ${pairs
                .map(
                  (p, i) => `
                <tr>
                  <td style="width:45%;"><strong>${i + 1}.</strong> ${esc(p.q)}</td>
                  <td class="print-qa-spacer">____</td>
                  <td style="width:45%;"><strong>${letters[i]}.</strong> ${esc(answers[i].a)}</td>
                </tr>`
                )
                .join('')}
            </table>
          </div>
        `;
      };

      const buildReadingSection = () => {
        const passages = unit.readingPassages || [];
        if (!passages.length) return '';
        const p = passages[readingIdx % passages.length];
        return `
          <div class="sheet-section">
            <h3 class="sheet-section-title">4. הבנת הנקרא: קראו את הקטע וענו על השאלות</h3>
            <div class="print-reading-box en-text">
              <div style="font-weight:800;font-size:1.15rem;margin-bottom:8px;">${esc(p.title)}</div>
              ${p.paragraphs.map((para) => `<p style="margin:0 0 8px;">${esc(para)}</p>`).join('')}
            </div>
            <ol class="print-sentence-list en-text" style="line-height:1.85;">
              ${p.questions
                .map((q) => {
                  if (q.type === 'mc') {
                    return `<li><strong>Circle the correct answer:</strong> ${esc(q.question)}<br/>
                      ${q.options.map((o, oi) => `<span style="margin-right:16px;">${['a)', 'b)', 'c)', 'd)'][oi]} ${esc(o)}</span>`).join('')}
                    </li>`;
                  }
                  if (q.type === 'tf') {
                    return `<li><strong>Circle True or False:</strong> ${esc(q.question)} &nbsp;&nbsp; <strong>True / False</strong></li>`;
                  }
                  if (q.type === 'fill') {
                    return `<li><strong>Complete the sentence</strong> (${q.wordBank.join(' / ')}):<br/>${esc(q.before)} ________________ ${esc(q.after)}</li>`;
                  }
                  return '';
                })
                .join('')}
            </ol>
          </div>
        `;
      };

      const buildListeningBundle = () => {
        const wordsPool = filterPart(unit.words);
        const chosenWords = shuffle(wordsPool).slice(0, Math.min(8, wordsPool.length));
        const wordRows = chosenWords.map((w) => {
          const distractors = shuffle(unit.words.filter((x) => x.id !== w.id)).slice(0, 3);
          return {
            target: w,
            options: shuffle([w, ...distractors]),
          };
        });

        const sentsPool = filterPart(unit.listeningSentences || []);
        const chosenSents = shuffle(sentsPool).slice(0, Math.min(5, sentsPool.length));
        const sentRows = chosenSents.map((s) => ({
          target: s,
          options: shuffle([s.correctHe, ...s.distractors.slice(0, 2)]),
        }));

        const studentHtml = `
          <div class="sheet-section">
            <h3 class="sheet-section-title">3א. האזנה למילים: הקשיבו להורה/מורה והקיפו את המילה ששמעתם</h3>
            ${wordRows
              .map(
                (row, i) => `
              <div class="print-listen-row en-text">
                <strong>${i + 1}.</strong>
                ${row.options
                  .map(
                    (o) =>
                      `<div class="print-listen-opt"><span style="font-size:1.15rem;">${o.emoji || ''}</span> ${esc(o.en)}</div>`
                  )
                  .join('')}
              </div>`
              )
              .join('')}
          </div>
          ${
            sentRows.length
              ? `<div class="sheet-section">
                  <h3 class="sheet-section-title">3ב. האזנה למשפטים: הקשיבו למשפט באנגלית והקיפו את המשמעות הנכונה בעברית</h3>
                  ${sentRows
                    .map(
                      (row, i) => `
                    <div class="print-listen-sent-box">
                      <div style="font-weight:800;margin-bottom:5px;">משפט ${i + 1}:</div>
                      <div style="display:flex;flex-wrap:wrap;gap:16px;font-size:0.95rem;">
                        ${row.options.map((opt, oi) => `<span>${['א)', 'ב)', 'ג)'][oi]} ${esc(opt)}</span>`).join('')}
                      </div>
                    </div>`
                    )
                    .join('')}
                </div>`
              : ''
          }
        `;

        const parentKeyHtml = `
          <div class="sheet-section print-parent-key">
            <h3 class="sheet-section-title" style="background:#e2e8f0;">✂️ דף הקראה להורה / מורה (מפתח תשובות – אל תראו לתלמיד!)</h3>
            <p style="margin:0 0 10px;font-size:0.9rem;color:#334155;">
              הוראות להורה: הקריאו כל מילה וכל משפט פעמיים לאט וברור באנגלית, והתלמיד מקיף את התשובה בדף שלו.
            </p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
              <div>
                <strong>חלק 3א – מילים להקראה:</strong>
                <ol class="en-text" style="margin:6px 0;padding-left:20px;line-height:1.75;">
                  ${wordRows
                    .map((r) => `<li><strong>${esc(r.target.en)}</strong> <span style="font-family:Rubik,sans-serif;color:#475569;">(${esc(r.target.he)})</span></li>`)
                    .join('')}
                </ol>
              </div>
              <div>
                ${
                  sentRows.length
                    ? `<strong>חלק 3ב – משפטים להקראה:</strong>
                       <ol class="en-text" style="margin:6px 0;padding-left:20px;line-height:1.75;">
                         ${sentRows
                           .map(
                             (r) =>
                               `<li><strong>${esc(r.target.text)}</strong><br/><span style="font-family:Rubik,sans-serif;font-size:0.86rem;color:#334155;">תשובה: ${esc(r.target.correctHe)}</span></li>`
                           )
                           .join('')}
                       </ol>`
                    : ''
                }
              </div>
            </div>
          </div>
        `;

        return { studentHtml, parentKeyHtml };
      };

      const buildWritingSection = () => {
        const tpl = unit.writingTemplate;
        if (!tpl) return '';
        const helperWords = Array.from(
          new Set(tpl.fields.flatMap((f) => f.chips || []).slice(0, 18))
        );
        return `
          <div class="sheet-section">
            <h3 class="sheet-section-title">5. כתיבה – על עצמי (All About Me): השלימו את המשפטים במידע אישי באנגלית</h3>
            <div class="print-wordbank-box en-text" style="font-size:0.92rem;">
              <div style="font-family:Rubik,sans-serif;direction:rtl;font-size:0.85rem;margin-bottom:4px;color:#475569;">מחסן מילים לעזרה:</div>
              ${helperWords.map((w) => `<span>${esc(w)}</span>`).join(' • ')}
            </div>
            <div style="margin-top:16px;">
              ${tpl.fields
                .map(
                  (f) => `
                <div class="print-about-me-line en-text">
                  <span>${esc(f.prefix)}</span>
                  <span class="print-about-me-blank"></span>
                  <span>${esc(f.suffix)}</span>
                </div>`
                )
                .join('')}
            </div>
          </div>
        `;
      };

      const draw = () => {
        let previewHtml = '';
        if (sheetType === 'vocab') {
          previewHtml = renderHeader(showTranslations ? 'מילון מילים ללימוד' : 'דף תרגול / הכתבת מילים') + buildVocabSection();
        } else if (sheetType === 'mixed') {
          previewHtml = renderHeader('דף תרגול: אוצר מילים והשלמת משפטים') + buildPictureAndFillSection();
        } else if (sheetType === 'qa') {
          previewHtml = renderHeader('דף תרגול: התאמת שאלות ותשובות') + buildQASection();
        } else if (sheetType === 'listening') {
          const listen = buildListeningBundle();
          previewHtml =
            renderHeader('דף תרגול: האזנה (חלק 3 במבחן)') +
            listen.studentHtml +
            `<div class="print-page-break"></div>` +
            listen.parentKeyHtml;
        } else if (sheetType === 'reading') {
          previewHtml = renderHeader('דף תרגול: הבנת הנקרא') + buildReadingSection();
        } else if (sheetType === 'writing') {
          previewHtml = renderHeader('דף תרגול כתיבה: All About Me') + buildWritingSection();
        } else if (sheetType === 'fullpack') {
          const listen = buildListeningBundle();
          previewHtml =
            renderHeader('חבילת הכנה מלאה למבחן (כל 5 החלקים)') +
            buildPictureAndFillSection() +
            `<div class="print-page-break"></div>` +
            buildQASection() +
            listen.studentHtml +
            `<div class="print-page-break"></div>` +
            buildReadingSection() +
            `<div class="print-page-break"></div>` +
            buildWritingSection() +
            `<div class="print-page-break"></div>` +
            listen.parentKeyHtml;
        }

        container.innerHTML = `
          <div class="card">
            <div class="no-print">
              <div class="game-header-bar">
                <div>
                  <h2 style="margin:0 0 4px;">🖨️ מרכז ההדפסה – דפי עבודה להדפסה (A4)</h2>
                  <div style="color:var(--text-muted);font-weight:600;">בחר סוג דף עבודה, ערבב לשאלות חדשות בכל פעם, ולחץ על "הדפס / שמור כ-PDF"!</div>
                </div>
                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                  <button class="btn btn-soft" id="shufflePrintBtn">🎲 ערבב שאלות מחדש</button>
                  <button class="btn btn-primary" id="doPrintBtn">🖨️ הדפס / שמור כ-PDF</button>
                </div>
              </div>

              <div class="print-type-pills">
                <button class="part-pill ${sheetType === 'vocab' ? 'active' : ''}" data-ptype="vocab">📚 רשימת מילים / הכתבה</button>
                <button class="part-pill ${sheetType === 'mixed' ? 'active' : ''}" data-ptype="mixed">🖼️ תמונות + השלמת משפטים</button>
                <button class="part-pill ${sheetType === 'qa' ? 'active' : ''}" data-ptype="qa">💬 שאלות ותשובות</button>
                <button class="part-pill ${sheetType === 'listening' ? 'active' : ''}" data-ptype="listening">🎧 האזנה (ילד + דף להורה)</button>
                <button class="part-pill ${sheetType === 'reading' ? 'active' : ''}" data-ptype="reading">📖 הבנת הנקרא</button>
                <button class="part-pill ${sheetType === 'writing' ? 'active' : ''}" data-ptype="writing">✍️ כתיבה – על עצמי</button>
                <button class="part-pill ${sheetType === 'fullpack' ? 'active' : ''}" data-ptype="fullpack">📦 חבילת חזרה מלאה למבחן!</button>
              </div>

              <div class="print-controls-bar">
                ${
                  sheetType === 'vocab'
                    ? `<button class="icon-btn ${showTranslations ? 'primary' : ''}" id="togglePrintHe">
                        ${showTranslations ? '✅ כולל תרגום לעברית (לחץ להפוך לדף ריק לתרגול)' : '📝 דף ריק למילוי עצמי (לחץ להצגת תרגום)'}
                      </button>`
                    : ''
                }
                ${
                  sheetType === 'reading' && (unit.readingPassages || []).length > 1
                    ? `<button class="icon-btn" id="switchPrintStory">📖 החלף קטע קריאה (קטע ${(readingIdx % unit.readingPassages.length) + 1}/${unit.readingPassages.length})</button>`
                    : ''
                }
                ${
                  (sheetType === 'vocab' || sheetType === 'mixed' || sheetType === 'qa' || sheetType === 'listening') && unit.parts && unit.parts.length
                    ? `<select id="printPartSel" style="border:2px solid var(--border);border-radius:12px;padding:7px 12px;font-family:inherit;font-weight:700;">
                        <option value="all" ${selectedPart === 'all' ? 'selected' : ''}>כל חלקי הפרק</option>
                        ${unit.parts.map((p) => `<option value="${p.id}" ${selectedPart === p.id ? 'selected' : ''}>${esc(p.name)} (${esc(p.pages)})</option>`).join('')}
                      </select>`
                    : ''
                }
              </div>
            </div>

            <div class="print-sheet-preview" data-seed="${seed}">
              ${previewHtml}
            </div>
          </div>
        `;

        container.querySelectorAll('[data-ptype]').forEach((b) => {
          b.addEventListener('click', () => {
            sheetType = b.dataset.ptype;
            draw();
          });
        });

        container.querySelector('#shufflePrintBtn').addEventListener('click', () => {
          seed++;
          draw();
        });

        container.querySelector('#doPrintBtn').addEventListener('click', () => {
          window.print();
        });

        const toggleHe = container.querySelector('#togglePrintHe');
        if (toggleHe) {
          toggleHe.addEventListener('click', () => {
            showTranslations = !showTranslations;
            draw();
          });
        }

        const swStory = container.querySelector('#switchPrintStory');
        if (swStory) {
          swStory.addEventListener('click', () => {
            readingIdx++;
            draw();
          });
        }

        const partSel = container.querySelector('#printPartSel');
        if (partSel) {
          partSel.addEventListener('change', (e) => {
            selectedPart = e.target.value === 'all' ? 'all' : Number(e.target.value);
            draw();
          });
        }
      };

      draw();
    },
  };
})();
