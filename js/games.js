/**
 * Interactive Exam-Prep Games Engine
 * Covers every exam section:
 * 1. Flashcards & Dictionary
 * 2. Word-Picture Match + Memory Pairs (Exam Section 1a)
 * 3. Sentence Word Bank (Exam Section 1b)
 * 4. Q&A Matching (Exam Section 2)
 * 5. Listening: Words & Sentences (Exam Section 3)
 * 6. Reading Comprehension: MC + True/False + Missing Word (Exam Section 4)
 * 7. Writing: About Me Template (Exam Section 5)
 * 8. Mini Practice Exam Simulator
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

  function renderPartFilter(unit, selectedPart, onSelect) {
    if (!unit.parts || !unit.parts.length) return '';
    const pills = [
      `<button class="part-pill ${selectedPart === 'all' ? 'active' : ''}" data-part="all">כל הפרק (${unit.words.length} מילים)</button>`,
      ...unit.parts.map((p) => {
        const count = unit.words.filter((w) => w.part === p.id).length;
        return `<button class="part-pill ${selectedPart === p.id ? 'active' : ''}" data-part="${p.id}">${esc(p.name)} (${count})</button>`;
      }),
    ].join('');
    return `<div class="part-filter-bar"><span style="font-weight:800;">סינון לפי חלק:</span> ${pills}</div>`;
  }

  function bindPartFilter(container, onSelect) {
    container.querySelectorAll('.part-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.AudioEngine.playClick();
        const val = btn.dataset.part === 'all' ? 'all' : Number(btn.dataset.part);
        onSelect(val);
      });
    });
  }

  function filterByPart(items, part) {
    if (!items) return [];
    if (part === 'all') return items;
    const filtered = items.filter((i) => i.part === part);
    return filtered.length ? filtered : items;
  }

  window.GameViews = {
    /* ============================================================
       1. FLASHCARDS & DICTIONARY
       ============================================================ */
    renderFlashcards(container, unit, app) {
      let selectedPart = 'all';
      let hideHebrew = false;
      let search = '';

      const draw = () => {
        const words = filterByPart(unit.words, selectedPart).filter((w) => {
          if (!search.trim()) return true;
          const q = search.trim().toLowerCase();
          return w.en.toLowerCase().includes(q) || w.he.includes(q);
        });
        const masteredCount = window.ProgressStore.getMasteredCount(unit.id);

        container.innerHTML = `
          <div class="card">
            <div class="game-header-bar">
              <div>
                <h2 style="margin:0 0 4px;">🃏 כרטיסיות ומילון – ${esc(unit.title)}</h2>
                <div style="color:var(--text-muted);font-weight:600;">לחץ על 🔊 כדי לשמוע הגייה באנגלית, וסמן ⭐ על מילים שכבר שולטים בהן (${masteredCount}/${unit.words.length})</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <input id="vocabSearch" type="text" placeholder="חיפוש מילה..." value="${esc(search)}"
                  style="border:2px solid var(--border);border-radius:12px;padding:8px 12px;font-family:inherit;font-size:0.92rem;width:165px;">
                <button id="toggleHideHe" class="icon-btn ${hideHebrew ? 'primary' : ''}">
                  ${hideHebrew ? '👁️ הצג תרגום' : '🙈 הסתר תרגום לבחינה'}
                </button>
              </div>
            </div>
            ${renderPartFilter(unit, selectedPart)}
            <div class="vocab-grid">
              ${words
                .map((w) => {
                  const isM = window.ProgressStore.isMastered(unit.id, w.id);
                  return `
                  <div class="word-card ${isM ? 'mastered' : ''}">
                    <span class="word-card-badge">Part ${w.part || 1}${w.page ? ' · ' + esc(w.page) : ''}</span>
                    <button class="master-star-btn" data-master="${w.id}" title="סמן כשולט במילה">${isM ? '⭐' : '☆'}</button>
                    <div class="word-card-emoji">${w.emoji || '📘'}</div>
                    <div class="word-card-en en-text">${esc(w.en)}</div>
                    <div class="word-card-he" data-he="${w.id}" style="${hideHebrew ? 'filter:blur(6px);cursor:pointer;' : ''}" title="${hideHebrew ? 'לחץ לחשיפה' : ''}">
                      ${esc(w.he)}
                    </div>
                    ${w.example ? `<div class="word-card-example en-text">${esc(w.example)}</div>` : ''}
                    <div class="word-card-actions">
                      <button class="mini-speak-btn" data-speak="${esc(w.en)}">🔊 שמע</button>
                      <button class="mini-speak-btn" data-speak-slow="${esc(w.en)}">🐢 לאט</button>
                      ${w.example ? `<button class="mini-speak-btn" data-speak="${esc(w.example)}" title="הקרא משפט">💬</button>` : ''}
                    </div>
                  </div>`;
                })
                .join('')}
            </div>
          </div>
        `;

        bindPartFilter(container, (p) => {
          selectedPart = p;
          draw();
        });

        const searchEl = container.querySelector('#vocabSearch');
        searchEl.addEventListener('input', (e) => {
          search = e.target.value;
          draw();
          const refreshed = container.querySelector('#vocabSearch');
          if (refreshed) {
            refreshed.focus();
            refreshed.setSelectionRange(search.length, search.length);
          }
        });

        container.querySelector('#toggleHideHe').addEventListener('click', () => {
          hideHebrew = !hideHebrew;
          draw();
        });

        container.querySelectorAll('[data-he]').forEach((el) => {
          if (hideHebrew) {
            el.addEventListener('click', () => {
              el.style.filter = 'none';
            });
          }
        });

        container.querySelectorAll('[data-speak]').forEach((btn) => {
          btn.addEventListener('click', () => window.AudioEngine.speak(btn.dataset.speak));
        });

        container.querySelectorAll('[data-speak-slow]').forEach((btn) => {
          btn.addEventListener('click', () => window.AudioEngine.speak(btn.dataset.speakSlow, { slow: true }));
        });

        container.querySelectorAll('[data-master]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nowM = window.ProgressStore.toggleMastered(unit.id, btn.dataset.master);
            if (nowM) window.AudioEngine.playCorrect();
            else window.AudioEngine.playClick();
            app.refreshStats();
            draw();
          });
        });
      };

      draw();
    },

    /* ============================================================
       2. WORD <-> PICTURE MATCH + MEMORY PAIRS (Exam Section 1a)
       ============================================================ */
    renderPictureGame(container, unit, app) {
      let selectedPart = 'all';
      let mode = 'quiz'; // 'quiz' | 'memory'
      let showHeHint = true;
      let questions = [];
      let idx = 0;
      let score = 0;
      let answered = false;

      // Memory state
      let memCards = [];
      let flipped = [];
      let matchedIds = new Set();
      let moves = 0;
      let lockBoard = false;

      const startQuiz = () => {
        const pool = filterByPart(unit.words, selectedPart);
        questions = shuffle(pool).slice(0, Math.min(10, pool.length));
        idx = 0;
        score = 0;
        answered = false;
        draw();
      };

      const startMemory = () => {
        const pool = shuffle(filterByPart(unit.words, selectedPart)).slice(0, 6);
        memCards = shuffle([
          ...pool.map((w) => ({ key: 'en-' + w.id, wordId: w.id, type: 'en', label: w.en, emoji: '', word: w })),
          ...pool.map((w) => ({ key: 'pic-' + w.id, wordId: w.id, type: 'pic', label: w.he, emoji: w.emoji || '📘', word: w })),
        ]);
        flipped = [];
        matchedIds = new Set();
        moves = 0;
        lockBoard = false;
        draw();
      };

      const draw = () => {
        if (mode === 'memory') {
          const allDone = memCards.length > 0 && matchedIds.size === memCards.length / 2;
          container.innerHTML = `
            <div class="card game-arena">
              <div class="game-header-bar">
                <h2 style="margin:0;">🖼️ משחק זיכרון – מילה ותמונה</h2>
                <div style="display:flex;gap:8px;">
                  <button class="icon-btn" id="switchQuiz">🎯 חידון תמונות</button>
                  <button class="icon-btn primary" id="restartMem">🔄 משחק חדש</button>
                </div>
              </div>
              ${renderPartFilter(unit, selectedPart)}
              <div style="margin-bottom:14px;font-weight:700;color:var(--text-muted);">
                מצא את כל 6 הזוגות! מהלכים: <strong>${moves}</strong> | זוגות שנמצאו: <strong>${matchedIds.size}/${memCards.length / 2}</strong>
              </div>
              <div class="memory-grid">
                ${memCards
                  .map((c, i) => {
                    const isRev = flipped.includes(i) || matchedIds.has(c.wordId);
                    const isM = matchedIds.has(c.wordId);
                    return `
                    <button class="mem-card ${isRev ? 'revealed' : ''} ${isM ? 'matched' : ''}" data-mem="${i}" ${isM ? 'disabled' : ''}>
                      ${
                        isRev
                          ? c.type === 'en'
                            ? `<span class="en-text" style="font-size:1.3rem;">${esc(c.label)}</span>`
                            : `<span style="font-size:2.2rem;">${c.emoji}</span><span style="font-size:0.9rem;">${esc(c.label)}</span>`
                          : `<span style="font-size:1.8rem;">❓</span>`
                      }
                    </button>`;
                  })
                  .join('')}
              </div>
              ${
                allDone
                  ? `<div class="feedback-banner ok" style="margin-top:20px;">
                      <span>🎉 כל הכבוד! מצאת את כל הזוגות ב-${moves} מהלכים! (+15 XP)</span>
                      <button class="btn btn-success" id="playAgainMem">שחק שוב 🔄</button>
                    </div>`
                  : ''
              }
            </div>
          `;

          bindPartFilter(container, (p) => {
            selectedPart = p;
            startMemory();
          });
          container.querySelector('#switchQuiz').addEventListener('click', () => {
            mode = 'quiz';
            startQuiz();
          });
          container.querySelector('#restartMem').addEventListener('click', startMemory);
          const pa = container.querySelector('#playAgainMem');
          if (pa) pa.addEventListener('click', startMemory);

          container.querySelectorAll('[data-mem]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const i = Number(btn.dataset.mem);
              if (lockBoard || flipped.includes(i) || matchedIds.has(memCards[i].wordId)) return;
              window.AudioEngine.playClick();
              flipped.push(i);
              if (memCards[i].type === 'en') window.AudioEngine.speak(memCards[i].label);
              draw();
              if (flipped.length === 2) {
                moves++;
                const [a, b] = flipped;
                if (memCards[a].wordId === memCards[b].wordId) {
                  matchedIds.add(memCards[a].wordId);
                  window.ProgressStore.markWordMastered(unit.id, memCards[a].wordId);
                  window.ProgressStore.addReward({ stars: 1, xp: 8, unitId: unit.id, skill: 'picture', word: memCards[a].wordId });
                  window.AudioEngine.playCorrect();
                  flipped = [];
                  if (matchedIds.size === memCards.length / 2) {
                    window.ProgressStore.addReward({ stars: 3, xp: 15, unitId: unit.id, skill: 'picture' });
                    window.AudioEngine.playFanfare();
                    app.launchConfetti();
                  }
                  app.refreshStats();
                  draw();
                } else {
                  lockBoard = true;
                  setTimeout(() => {
                    flipped = [];
                    lockBoard = false;
                    draw();
                  }, 800);
                }
              }
            });
          });
          return;
        }

        // QUIZ MODE
        if (idx >= questions.length) {
          window.AudioEngine.playFanfare();
          app.launchConfetti();
          container.innerHTML = `
            <div class="card game-arena" style="text-align:center;">
              <div style="font-size:64px;">🏆</div>
              <h2>סיימת את הסיבוב!</h2>
              <p style="font-size:1.25rem;font-weight:700;">ענית נכון על ${score} מתוך ${questions.length} מילים!</p>
              <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:18px;">
                <button class="btn btn-primary" id="againQuiz">סיבוב חדש 🔄</button>
                <button class="btn btn-teal" id="goMem">נסה משחק זיכרון 🧩</button>
              </div>
            </div>
          `;
          container.querySelector('#againQuiz').addEventListener('click', startQuiz);
          container.querySelector('#goMem').addEventListener('click', () => {
            mode = 'memory';
            startMemory();
          });
          return;
        }

        const q = questions[idx];
        const distractors = shuffle(unit.words.filter((w) => w.id !== q.id)).slice(0, 3);
        const options = shuffle([q, ...distractors]);

        container.innerHTML = `
          <div class="card game-arena">
            <div class="game-header-bar">
              <div>
                <h2 style="margin:0;">🖼️ התאמת מילה לתמונה <span style="font-size:0.9rem;color:var(--text-muted);">(חלק 1 במבחן)</span></h2>
                <div style="font-weight:700;color:var(--text-muted);">שאלה ${idx + 1} מתוך ${questions.length} | ניקוד: ${score}</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="icon-btn" id="toggleHintBtn">${showHeHint ? '🙈 בלי עברית (אתגר!)' : '💡 הצג רמז בעברית'}</button>
                <button class="icon-btn primary" id="switchMem">🧠 משחק זיכרון</button>
              </div>
            </div>
            ${renderPartFilter(unit, selectedPart)}

            <div class="game-prompt-box">
              <div class="big-emoji-stage">${q.emoji || '📘'}</div>
              ${showHeHint ? `<div style="font-size:1.35rem;font-weight:800;color:var(--primary-dark);">${esc(q.he)}</div>` : `<div style="font-size:1rem;font-weight:700;color:var(--text-muted);">בחר את המילה באנגלית שמתאימה לתמונה!</div>`}
              ${q.hint && !showHeHint ? `<div style="font-size:0.92rem;color:var(--text-muted);margin-top:4px;">רמז: ${esc(q.hint)}</div>` : ''}
            </div>

            <div class="options-grid">
              ${options
                .map(
                  (opt) => `
                <button class="option-btn" data-opt="${opt.id}">
                  <span class="en-text" style="font-size:1.45rem;">${esc(opt.en)}</span>
                </button>`
                )
                .join('')}
            </div>
            <div id="picFeedback"></div>
          </div>
        `;

        bindPartFilter(container, (p) => {
          selectedPart = p;
          startQuiz();
        });
        container.querySelector('#toggleHintBtn').addEventListener('click', () => {
          showHeHint = !showHeHint;
          draw();
        });
        container.querySelector('#switchMem').addEventListener('click', () => {
          mode = 'memory';
          startMemory();
        });

        container.querySelectorAll('[data-opt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answered) return;
            answered = true;
            const picked = btn.dataset.opt;
            const isOk = picked === q.id;
            container.querySelectorAll('[data-opt]').forEach((b) => {
              b.disabled = true;
              if (b.dataset.opt === q.id) b.classList.add('correct');
            });

            const fb = container.querySelector('#picFeedback');
            if (isOk) {
              score++;
              window.AudioEngine.playCorrect();
              setTimeout(() => window.AudioEngine.speak(q.en), 220);
              window.ProgressStore.markWordMastered(unit.id, q.id);
              window.ProgressStore.addReward({ stars: 1, xp: 10, unitId: unit.id, skill: 'picture', word: q.id });
              app.refreshStats();
              fb.innerHTML = `
                <div class="feedback-banner ok">
                  <span>🌟 מעולה! <strong class="en-text">${esc(q.en)}</strong> = ${esc(q.he)}</span>
                  <button class="btn btn-success" id="nextPicBtn">לשאלה הבאה ⬅️</button>
                </div>`;
            } else {
              btn.classList.add('wrong');
              window.AudioEngine.playWrong();
              window.ProgressStore.recordMiss({ unitId: unit.id, skill: 'picture', word: q.id });
              setTimeout(() => window.AudioEngine.speak(q.en), 250);
              fb.innerHTML = `
                <div class="feedback-banner err">
                  <span>לא נורא! התשובה הנכונה היא <strong class="en-text">${esc(q.en)}</strong> (${esc(q.he)})</span>
                  <button class="btn btn-primary" id="nextPicBtn">המשך ⬅️</button>
                </div>`;
            }
            fb.querySelector('#nextPicBtn').addEventListener('click', () => {
              idx++;
              answered = false;
              draw();
            });
          });
        });
      };

      startQuiz();
    },

    /* ============================================================
       3. SENTENCE WORD BANK (Exam Section 1b)
       ============================================================ */
    renderFillBlankGame(container, unit, app) {
      let selectedPart = 'all';
      let items = [];
      let idx = 0;
      let score = 0;
      let showHint = false;
      let answered = false;

      const start = () => {
        const pool = filterByPart(unit.fillBlanks || [], selectedPart);
        items = shuffle(pool).slice(0, Math.min(10, pool.length));
        idx = 0;
        score = 0;
        showHint = false;
        answered = false;
        draw();
      };

      const draw = () => {
        if (!items.length) {
          container.innerHTML = `<div class="card empty-notice">אין עדיין משפטי השלמה בפרק זה.</div>`;
          return;
        }
        if (idx >= items.length) {
          window.AudioEngine.playFanfare();
          app.launchConfetti();
          container.innerHTML = `
            <div class="card game-arena" style="text-align:center;">
              <div style="font-size:64px;">🧩</div>
              <h2>אלוף המשפטים!</h2>
              <p style="font-size:1.2rem;font-weight:700;">השלמת נכון ${score} מתוך ${items.length} משפטים!</p>
              <button class="btn btn-primary" id="restartFill">שחק סיבוב נוסף 🔄</button>
            </div>`;
          container.querySelector('#restartFill').addEventListener('click', start);
          return;
        }

        const item = items[idx];
        const choices = shuffle(item.options);

        container.innerHTML = `
          <div class="card game-arena">
            <div class="game-header-bar">
              <div>
                <h2 style="margin:0;">🧩 השלמת משפט ממחסן מילים <span style="font-size:0.9rem;color:var(--text-muted);">(חלק 1 במבחן)</span></h2>
                <div style="font-weight:700;color:var(--text-muted);">משפט ${idx + 1} מתוך ${items.length} | ניקוד: ${score}</div>
              </div>
              <button class="icon-btn" id="hintFillBtn">💡 רמז בעברית</button>
            </div>
            ${renderPartFilter(unit, selectedPart)}

            <div class="game-prompt-box">
              <div style="font-size:0.9rem;font-weight:700;color:var(--text-muted);margin-bottom:8px;">בחר את המילה החסרה מתוך מחסן המילים:</div>
              <div class="sentence-display en-text">
                ${esc(item.before)}
                <span class="blank-slot" id="blankSlot">_____</span>
                ${esc(item.after)}
              </div>
              <div id="heHintRow" style="margin-top:10px;font-weight:700;color:var(--teal);min-height:24px;">
                ${showHint ? '💡 ' + esc(item.heHint || '') : ''}
              </div>
            </div>

            <div class="word-bank-chips">
              ${choices
                .map((c) => `<button class="bank-chip en-text" data-word="${esc(c)}">${esc(c)}</button>`)
                .join('')}
            </div>
            <div id="fillFeedback"></div>
          </div>
        `;

        bindPartFilter(container, (p) => {
          selectedPart = p;
          start();
        });

        container.querySelector('#hintFillBtn').addEventListener('click', () => {
          showHint = true;
          container.querySelector('#heHintRow').textContent = '💡 ' + (item.heHint || '');
        });

        container.querySelectorAll('[data-word]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answered) return;
            answered = true;
            const chosen = btn.dataset.word;
            const isOk = chosen.toLowerCase() === item.answer.toLowerCase();
            const fullSentence = `${item.before} ${item.answer} ${item.after}`.replace(/\s+([.,!?])/g, '$1').trim();
            const slot = container.querySelector('#blankSlot');
            slot.textContent = item.answer;
            slot.classList.add('filled-ok');

            container.querySelectorAll('[data-word]').forEach((b) => (b.disabled = true));
            const fb = container.querySelector('#fillFeedback');
            if (isOk) {
              score++;
              window.AudioEngine.playCorrect();
              setTimeout(() => window.AudioEngine.speak(fullSentence), 240);
              window.ProgressStore.addReward({ stars: 1, xp: 12, unitId: unit.id, skill: 'fill', word: item.answer });
              app.refreshStats();
              fb.innerHTML = `
                <div class="feedback-banner ok">
                  <span>✅ בול פגיעה! <span class="en-text">"${esc(fullSentence)}"</span> (${esc(item.heHint || '')})</span>
                  <div style="display:flex;gap:8px;">
                    <button class="btn btn-soft" id="replayFill">🔊 שמע</button>
                    <button class="btn btn-success" id="nextFill">למשפט הבא ⬅️</button>
                  </div>
                </div>`;
            } else {
              window.AudioEngine.playWrong();
              window.ProgressStore.recordMiss({ unitId: unit.id, skill: 'fill', word: item.answer });
              setTimeout(() => window.AudioEngine.speak(fullSentence), 260);
              fb.innerHTML = `
                <div class="feedback-banner err">
                  <span>כמעט! המשפט הנכון: <strong class="en-text">${esc(fullSentence)}</strong> (${esc(item.heHint || '')})</span>
                  <div style="display:flex;gap:8px;">
                    <button class="btn btn-soft" id="replayFill">🔊 שמע</button>
                    <button class="btn btn-primary" id="nextFill">המשך ⬅️</button>
                  </div>
                </div>`;
            }
            fb.querySelector('#replayFill').addEventListener('click', () => window.AudioEngine.speak(fullSentence));
            fb.querySelector('#nextFill').addEventListener('click', () => {
              idx++;
              showHint = false;
              answered = false;
              draw();
            });
          });
        });
      };

      start();
    },

    /* ============================================================
       4. QUESTIONS & ANSWERS MATCHING (Exam Section 2)
       ============================================================ */
    renderQAGame(container, unit, app) {
      let selectedPart = 'all';
      let roundPairs = [];
      let shuffledAnswers = [];
      let selectedQ = null;
      let matchedIds = new Set();
      let showHe = false;

      const startRound = () => {
        const pool = filterByPart(unit.qaPairs || [], selectedPart);
        roundPairs = shuffle(pool).slice(0, Math.min(5, pool.length));
        shuffledAnswers = shuffle(roundPairs);
        selectedQ = null;
        matchedIds = new Set();
        draw();
      };

      const draw = () => {
        if (!roundPairs.length) {
          container.innerHTML = `<div class="card empty-notice">אין עדיין שאלות ותשובות בפרק זה.</div>`;
          return;
        }
        const allDone = matchedIds.size === roundPairs.length;

        container.innerHTML = `
          <div class="card">
            <div class="game-header-bar">
              <div>
                <h2 style="margin:0;">💬 התאמת שאלות ותשובות <span style="font-size:0.9rem;color:var(--text-muted);">(חלק 2 במבחן)</span></h2>
                <div style="font-weight:700;color:var(--text-muted);">בחר שאלה בצד אחד ואז לחץ על התשובה שמתאימה לה! (${matchedIds.size}/${roundPairs.length})</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="icon-btn ${showHe ? 'primary' : ''}" id="toggleQaHe">${showHe ? '🙈 הסתר תרגום' : '💡 הצג תרגום לעברית'}</button>
                <button class="icon-btn primary" id="newQaRound">🎲 סט שאלות חדש</button>
              </div>
            </div>
            ${renderPartFilter(unit, selectedPart)}

            <div class="qa-columns">
              <div class="qa-col">
                <div style="font-weight:800;color:var(--primary-dark);margin-bottom:4px;">❓ שאלות (Questions)</div>
                ${roundPairs
                  .map((p) => {
                    const isM = matchedIds.has(p.id);
                    const isSel = selectedQ === p.id;
                    return `
                    <div class="qa-item ${isM ? 'matched' : ''} ${isSel ? 'selected' : ''}" data-q="${p.id}">
                      <div>
                        <div class="en-text">${esc(p.q)}</div>
                        ${showHe ? `<div style="font-size:0.84rem;color:var(--text-muted);direction:rtl;">${esc(p.heQ)}</div>` : ''}
                      </div>
                      <button class="mini-speak-btn" data-speak-qa="${esc(p.q)}" title="הקרא">🔊</button>
                    </div>`;
                  })
                  .join('')}
              </div>

              <div class="qa-col">
                <div style="font-weight:800;color:var(--teal);margin-bottom:4px;">💬 תשובות (Answers)</div>
                ${shuffledAnswers
                  .map((p) => {
                    const isM = matchedIds.has(p.id);
                    return `
                    <div class="qa-item ${isM ? 'matched' : ''}" data-a="${p.id}">
                      <div>
                        <div class="en-text">${esc(p.a)}</div>
                        ${showHe ? `<div style="font-size:0.84rem;color:var(--text-muted);direction:rtl;">${esc(p.heA)}</div>` : ''}
                      </div>
                      <button class="mini-speak-btn" data-speak-qa="${esc(p.a)}" title="הקרא">🔊</button>
                    </div>`;
                  })
                  .join('')}
              </div>
            </div>

            ${
              allDone
                ? `<div class="feedback-banner ok" style="margin-top:18px;">
                    <span>🎉 כל הכבוד! חיברת את כל השאלות והתשובות נכון!</span>
                    <button class="btn btn-success" id="nextQaRound">סיבוב חדש 🔄</button>
                  </div>`
                : ''
            }
          </div>
        `;

        bindPartFilter(container, (p) => {
          selectedPart = p;
          startRound();
        });
        container.querySelector('#toggleQaHe').addEventListener('click', () => {
          showHe = !showHe;
          draw();
        });
        container.querySelector('#newQaRound').addEventListener('click', startRound);
        const nxt = container.querySelector('#nextQaRound');
        if (nxt) nxt.addEventListener('click', startRound);

        container.querySelectorAll('[data-speak-qa]').forEach((b) => {
          b.addEventListener('click', (e) => {
            e.stopPropagation();
            window.AudioEngine.speak(b.dataset.speakQa);
          });
        });

        container.querySelectorAll('[data-q]').forEach((el) => {
          el.addEventListener('click', () => {
            const id = el.dataset.q;
            if (matchedIds.has(id)) return;
            selectedQ = id;
            const pair = roundPairs.find((p) => p.id === id);
            if (pair) window.AudioEngine.speak(pair.q);
            draw();
          });
        });

        container.querySelectorAll('[data-a]').forEach((el) => {
          el.addEventListener('click', () => {
            const aid = el.dataset.a;
            if (matchedIds.has(aid) || !selectedQ) return;
            if (selectedQ === aid) {
              matchedIds.add(aid);
              const pair = roundPairs.find((p) => p.id === aid);
              selectedQ = null;
              window.AudioEngine.playCorrect();
              if (pair) setTimeout(() => window.AudioEngine.speak(pair.a), 200);
              window.ProgressStore.addReward({ stars: 1, xp: 10, unitId: unit.id, skill: 'qa' });
              if (matchedIds.size === roundPairs.length) {
                window.AudioEngine.playFanfare();
                app.launchConfetti();
              }
              app.refreshStats();
              draw();
            } else {
              window.AudioEngine.playWrong();
              window.ProgressStore.recordMiss({ unitId: unit.id, skill: 'qa' });
              el.classList.add('wrong-flash');
              setTimeout(() => el.classList.remove('wrong-flash'), 400);
            }
          });
        });
      };

      startRound();
    },

    /* ============================================================
       5. LISTENING CHALLENGE — WORDS & SENTENCES (Exam Section 3)
       ============================================================ */
    renderListeningGame(container, unit, app) {
      let subMode = 'words'; // 'words' | 'sentences'
      let selectedPart = 'all';
      let items = [];
      let idx = 0;
      let score = 0;
      let answered = false;

      const start = () => {
        if (subMode === 'words') {
          const pool = filterByPart(unit.words, selectedPart);
          items = shuffle(pool).slice(0, Math.min(10, pool.length));
        } else {
          const pool = filterByPart(unit.listeningSentences || [], selectedPart);
          items = shuffle(pool).slice(0, Math.min(8, pool.length));
        }
        idx = 0;
        score = 0;
        answered = false;
        draw();
        setTimeout(() => speakCurrent(false), 260);
      };

      const speakCurrent = (slow) => {
        if (idx >= items.length) return;
        const cur = items[idx];
        window.AudioEngine.speak(subMode === 'words' ? cur.en : cur.text, { slow });
      };

      const draw = () => {
        if (!items.length) {
          container.innerHTML = `<div class="card empty-notice">אין תוכן האזנה זמין כרגע בפרק זה.</div>`;
          return;
        }
        if (idx >= items.length) {
          window.AudioEngine.playFanfare();
          app.launchConfetti();
          container.innerHTML = `
            <div class="card game-arena" style="text-align:center;">
              <div style="font-size:64px;">🎧</div>
              <h2>אוזניים של אלוף!</h2>
              <p style="font-size:1.25rem;font-weight:700;">זיהית נכון ${score} מתוך ${items.length}!</p>
              <div style="display:flex;justify-content:center;gap:12px;margin-top:16px;">
                <button class="btn btn-primary" id="againListen">סיבוב חדש 🔄</button>
                <button class="btn btn-teal" id="swapListenMode">${subMode === 'words' ? 'עבור להאזנה למשפטים 💬' : 'עבור להאזנה למילים 🔤'}</button>
              </div>
            </div>`;
          container.querySelector('#againListen').addEventListener('click', start);
          container.querySelector('#swapListenMode').addEventListener('click', () => {
            subMode = subMode === 'words' ? 'sentences' : 'words';
            start();
          });
          return;
        }

        const cur = items[idx];
        let optionsHtml = '';
        if (subMode === 'words') {
          const others = shuffle(unit.words.filter((w) => w.id !== cur.id)).slice(0, 3);
          const opts = shuffle([cur, ...others]);
          optionsHtml = opts
            .map(
              (o) => `
              <button class="option-btn" data-ans="${o.id}">
                <span style="font-size:2rem;">${o.emoji || '📘'}</span>
                <span class="en-text" style="font-size:1.3rem;">${esc(o.en)}</span>
                <span style="font-size:0.88rem;color:var(--text-muted);">${esc(o.he)}</span>
              </button>`
            )
            .join('');
        } else {
          const opts = shuffle([cur.correctHe, ...cur.distractors]);
          optionsHtml = opts
            .map(
              (o) => `
              <button class="option-btn" data-ans="${esc(o)}" style="font-size:1.05rem;">
                <span>${esc(o)}</span>
              </button>`
            )
            .join('');
        }

        container.innerHTML = `
          <div class="card game-arena">
            <div class="game-header-bar">
              <div>
                <h2 style="margin:0;">🎧 משחק האזנה <span style="font-size:0.9rem;color:var(--text-muted);">(חלק 3 במבחן)</span></h2>
                <div style="font-weight:700;color:var(--text-muted);">שאלה ${idx + 1} מתוך ${items.length} | ניקוד: ${score}</div>
              </div>
              <div style="display:flex;gap:8px;">
                <button class="icon-btn ${subMode === 'words' ? 'primary' : ''}" id="modeWords">🔤 מילים</button>
                <button class="icon-btn ${subMode === 'sentences' ? 'primary' : ''}" id="modeSents">💬 משפטים</button>
              </div>
            </div>
            ${renderPartFilter(unit, selectedPart)}

            <div class="game-prompt-box">
              <div style="font-size:1.1rem;font-weight:700;margin-bottom:14px;">
                ${subMode === 'words' ? 'הקשב למילה ובחר את הכרטיס המתאים:' : 'הקשב למשפט ובחר את הפירוש הנכון:'}
              </div>
              <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
                <button class="btn btn-primary" id="playNormalBtn" style="font-size:1.15rem;padding:14px 26px;">🔊 השמע שוב</button>
                <button class="btn btn-amber" id="playSlowBtn" style="font-size:1.05rem;">🐢 השמע לאט</button>
              </div>
            </div>

            <div class="options-grid">${optionsHtml}</div>
            <div id="listenFeedback"></div>
          </div>
        `;

        bindPartFilter(container, (p) => {
          selectedPart = p;
          start();
        });
        container.querySelector('#modeWords').addEventListener('click', () => {
          if (subMode !== 'words') {
            subMode = 'words';
            start();
          }
        });
        container.querySelector('#modeSents').addEventListener('click', () => {
          if (subMode !== 'sentences') {
            subMode = 'sentences';
            start();
          }
        });
        container.querySelector('#playNormalBtn').addEventListener('click', () => speakCurrent(false));
        container.querySelector('#playSlowBtn').addEventListener('click', () => speakCurrent(true));

        container.querySelectorAll('[data-ans]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answered) return;
            answered = true;
            const correctVal = subMode === 'words' ? cur.id : cur.correctHe;
            const isOk = btn.dataset.ans === correctVal;
            container.querySelectorAll('[data-ans]').forEach((b) => {
              b.disabled = true;
              if (b.dataset.ans === correctVal) b.classList.add('correct');
            });

            const fb = container.querySelector('#listenFeedback');
            const revealEn = subMode === 'words' ? `${cur.en} (${cur.he})` : `${cur.text} — ${cur.correctHe}`;
            if (isOk) {
              score++;
              window.AudioEngine.playCorrect();
              window.ProgressStore.addReward({ stars: 1, xp: 12, unitId: unit.id, skill: 'listen', word: subMode === 'words' ? cur.id : null });
              app.refreshStats();
              fb.innerHTML = `
                <div class="feedback-banner ok">
                  <span>🎧 מעולה! <span class="en-text">${esc(revealEn)}</span></span>
                  <button class="btn btn-success" id="nextListen">הבא ⬅️</button>
                </div>`;
            } else {
              btn.classList.add('wrong');
              window.AudioEngine.playWrong();
              window.ProgressStore.recordMiss({ unitId: unit.id, skill: 'listen', word: subMode === 'words' ? cur.id : null });
              fb.innerHTML = `
                <div class="feedback-banner err">
                  <span>התשובה הנכונה: <strong class="en-text">${esc(revealEn)}</strong></span>
                  <button class="btn btn-primary" id="nextListen">המשך ⬅️</button>
                </div>`;
            }
            fb.querySelector('#nextListen').addEventListener('click', () => {
              idx++;
              answered = false;
              draw();
              setTimeout(() => speakCurrent(false), 260);
            });
          });
        });
      };

      start();
    },

    /* ============================================================
       6. READING COMPREHENSION (Exam Section 4)
       ============================================================ */
    renderReadingGame(container, unit, app) {
      const passages = unit.readingPassages || [];
      if (!passages.length) {
        container.innerHTML = `<div class="card empty-notice">אין עדיין קטעי קריאה בפרק זה.</div>`;
        return;
      }

      let pIdx = 0;
      const wordLookup = new Map();
      unit.words.forEach((w) => {
        wordLookup.set(w.en.toLowerCase(), w);
        wordLookup.set(w.en.toLowerCase() + 's', w);
      });

      const draw = () => {
        const passage = passages[pIdx];
        const fullText = passage.paragraphs.join(' ');
        const answersState = {};

        const makeTappable = (para) =>
          para
            .split(/(\s+)/)
            .map((tok) => {
              const clean = tok.replace(/[^a-zA-Z']/g, '').toLowerCase();
              if (!clean) return esc(tok);
              return `<span class="tappable-word" data-tok="${esc(clean)}">${esc(tok)}</span>`;
            })
            .join('');

        container.innerHTML = `
          <div class="card">
            <div class="game-header-bar">
              <div>
                <h2 style="margin:0;">📖 הבנת הנקרא <span style="font-size:0.9rem;color:var(--text-muted);">(חלק 4 במבחן)</span></h2>
                <div style="font-weight:700;color:var(--text-muted);">קראו בקול (או הקשיבו!), לחצו על כל מילה בקטע כדי לשמוע ולתרגם, וענו על השאלות!</div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${passages
                  .map(
                    (p, i) =>
                      `<button class="icon-btn ${i === pIdx ? 'primary' : ''}" data-pidx="${i}">${p.emoji || '📖'} קטע ${i + 1}</button>`
                  )
                  .join('')}
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin:14px 0;">
              <h3 style="margin:0;">${passage.emoji || '📖'} <span class="en-text">${esc(passage.title)}</span> — ${esc(passage.heTitle || '')}</h3>
              <div style="display:flex;gap:8px;">
                <button class="btn btn-primary" id="readAloudBtn">🔊 הקרא את הקטע</button>
                <button class="btn btn-amber" id="readSlowBtn">🐢 הקרא לאט</button>
                <button class="btn btn-outline" id="stopReadBtn">⏹️ עצור</button>
              </div>
            </div>

            <div class="word-tooltip-bar" id="wordTooltip">
              <span>👆 טיפ: לחץ על כל מילה באנגלית בקטע כדי לשמוע אותה ולראות תרגום!</span>
            </div>

            <div class="reading-story-box en-text">
              ${passage.paragraphs.map((p) => `<p style="margin:0 0 12px;">${makeTappable(p)}</p>`).join('')}
            </div>

            <h3 style="margin:20px 0 12px;">📝 שאלות על הקטע (בדיוק כמו במבחן):</h3>

            <div id="readingQuestions">
              ${passage.questions
                .map((q, qi) => {
                  if (q.type === 'mc') {
                    return `
                    <div class="reading-q-card" data-qcard="${qi}">
                      <div style="font-weight:800;margin-bottom:10px;">
                        <span style="color:var(--primary);">${qi + 1}. שאלה ברירתית:</span>
                        <span class="en-text" style="font-size:1.12rem;margin-right:8px;">${esc(q.question)}</span>
                      </div>
                      <div class="options-grid">
                        ${q.options
                          .map(
                            (opt, oi) =>
                              `<button class="option-btn en-text" style="padding:12px;font-size:1rem;" data-q="${qi}" data-mc="${oi}">${esc(opt)}</button>`
                          )
                          .join('')}
                      </div>
                      <div class="q-fb" id="qfb-${qi}"></div>
                    </div>`;
                  }
                  if (q.type === 'tf') {
                    return `
                    <div class="reading-q-card" data-qcard="${qi}">
                      <div style="font-weight:800;margin-bottom:10px;">
                        <span style="color:var(--teal);">${qi + 1}. נכון / לא נכון:</span>
                        <span class="en-text" style="font-size:1.12rem;margin-right:8px;">${esc(q.question)}</span>
                      </div>
                      <div style="display:flex;gap:12px;flex-wrap:wrap;">
                        <button class="option-btn" style="flex:1;padding:12px;" data-q="${qi}" data-tf="true">✅ True (נכון)</button>
                        <button class="option-btn" style="flex:1;padding:12px;" data-q="${qi}" data-tf="false">❌ False (לא נכון)</button>
                      </div>
                      <div class="q-fb" id="qfb-${qi}"></div>
                    </div>`;
                  }
                  if (q.type === 'fill') {
                    return `
                    <div class="reading-q-card" data-qcard="${qi}">
                      <div style="font-weight:800;margin-bottom:10px;">
                        <span style="color:var(--pink);">${qi + 1}. השלם את המילה החסרה:</span>
                      </div>
                      <div class="en-text" style="font-size:1.25rem;font-weight:700;margin-bottom:12px;text-align:left;">
                        ${esc(q.before)} <span class="blank-slot" id="rblank-${qi}">_____</span> ${esc(q.after)}
                      </div>
                      <div class="word-bank-chips" style="justify-content:flex-start;margin-top:8px;">
                        ${shuffle(q.wordBank)
                          .map((w) => `<button class="bank-chip en-text" style="padding:8px 18px;font-size:1.1rem;" data-q="${qi}" data-fill="${esc(w)}">${esc(w)}</button>`)
                          .join('')}
                      </div>
                      <div class="q-fb" id="qfb-${qi}"></div>
                    </div>`;
                  }
                  return '';
                })
                .join('')}
            </div>
          </div>
        `;

        container.querySelectorAll('[data-pidx]').forEach((b) => {
          b.addEventListener('click', () => {
            window.AudioEngine.stopSpeech();
            pIdx = Number(b.dataset.pidx);
            draw();
          });
        });

        container.querySelector('#readAloudBtn').addEventListener('click', () => window.AudioEngine.speak(fullText));
        container.querySelector('#readSlowBtn').addEventListener('click', () => window.AudioEngine.speak(fullText, { slow: true }));
        container.querySelector('#stopReadBtn').addEventListener('click', () => window.AudioEngine.stopSpeech());

        container.querySelectorAll('[data-tok]').forEach((sp) => {
          sp.addEventListener('click', () => {
            const tok = sp.dataset.tok;
            window.AudioEngine.speak(tok);
            const found = wordLookup.get(tok);
            const bar = container.querySelector('#wordTooltip');
            if (found) {
              bar.innerHTML = `<span>${found.emoji || '📘'} <strong class="en-text">${esc(found.en)}</strong> = <strong>${esc(found.he)}</strong></span><span style="font-size:0.85rem;color:var(--text-muted);">Part ${found.part}</span>`;
            } else {
              bar.innerHTML = `<span>🔊 <strong class="en-text">${esc(tok)}</strong> (מילה מהסיפור — האזן להגייה!)</span>`;
            }
          });
        });

        // Handle question clicks
        const markResult = (qi, isOk, msg) => {
          if (answersState[qi]) return;
          answersState[qi] = true;
          const fb = container.querySelector(`#qfb-${qi}`);
          if (isOk) {
            window.AudioEngine.playCorrect();
            window.ProgressStore.addReward({ stars: 1, xp: 15, unitId: unit.id, skill: 'reading' });
            app.refreshStats();
            fb.innerHTML = `<div class="feedback-banner ok" style="margin-top:10px;padding:10px 14px;">✅ כל הכבוד! ${msg || ''}</div>`;
            if (Object.keys(answersState).length === passage.questions.length) {
              window.AudioEngine.playFanfare();
              app.launchConfetti();
            }
          } else {
            window.AudioEngine.playWrong();
            window.ProgressStore.recordMiss({ unitId: unit.id, skill: 'reading' });
            fb.innerHTML = `<div class="feedback-banner err" style="margin-top:10px;padding:10px 14px;">❌ ${msg || 'נסה לשים לב למשפט בקטע!'}</div>`;
          }
        };

        container.querySelectorAll('[data-mc]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const qi = Number(btn.dataset.q);
            if (answersState[qi]) return;
            const q = passage.questions[qi];
            const picked = Number(btn.dataset.mc);
            const card = container.querySelector(`[data-qcard="${qi}"]`);
            card.querySelectorAll('[data-mc]').forEach((b) => {
              b.disabled = true;
              if (Number(b.dataset.mc) === q.answerIndex) b.classList.add('correct');
            });
            if (picked !== q.answerIndex) btn.classList.add('wrong');
            markResult(qi, picked === q.answerIndex, `התשובה הנכונה: ${q.options[q.answerIndex]}`);
          });
        });

        container.querySelectorAll('[data-tf]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const qi = Number(btn.dataset.q);
            if (answersState[qi]) return;
            const q = passage.questions[qi];
            const picked = btn.dataset.tf === 'true';
            const card = container.querySelector(`[data-qcard="${qi}"]`);
            card.querySelectorAll('[data-tf]').forEach((b) => {
              b.disabled = true;
              if ((b.dataset.tf === 'true') === q.answer) b.classList.add('correct');
            });
            if (picked !== q.answer) btn.classList.add('wrong');
            markResult(qi, picked === q.answer, q.explanation || '');
          });
        });

        container.querySelectorAll('[data-fill]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const qi = Number(btn.dataset.q);
            if (answersState[qi]) return;
            const q = passage.questions[qi];
            const picked = btn.dataset.fill;
            const isOk = picked.toLowerCase() === q.answer.toLowerCase();
            const slot = container.querySelector(`#rblank-${qi}`);
            slot.textContent = q.answer;
            slot.classList.add('filled-ok');
            const card = container.querySelector(`[data-qcard="${qi}"]`);
            card.querySelectorAll('[data-fill]').forEach((b) => (b.disabled = true));
            markResult(qi, isOk, `המילה החסרה היא: ${q.answer}`);
          });
        });
      };

      draw();
    },

    /* ============================================================
       7. WRITING — ABOUT ME TEMPLATE (Exam Section 5)
       ============================================================ */
    renderWritingGame(container, unit, app) {
      const tpl = unit.writingTemplate;
      if (!tpl) {
        container.innerHTML = `<div class="card empty-notice">אין תבנית כתיבה מוגדרת לפרק זה.</div>`;
        return;
      }

      const draft = { ...window.ProgressStore.getWritingDraft(unit.id) };

      const buildStoryText = () =>
        tpl.fields
          .map((f) => {
            const val = (draft[f.id] || '').trim() || `___`;
            return `${f.prefix} ${val} ${f.suffix}`.replace(/\s+([.,!?])/g, '$1');
          })
          .join(' ');

      const renderPreview = () => {
        const previewEl = container.querySelector('#postcardLines');
        if (!previewEl) return;
        previewEl.innerHTML = tpl.fields
          .map((f) => {
            const val = (draft[f.id] || '').trim();
            const shown = val
              ? `<strong style="color:var(--primary-dark);">${esc(val)}</strong>`
              : `<span style="color:#94a3b8;">________</span>`;
            return `<div>${esc(f.prefix)} ${shown}${esc(f.suffix)}</div>`;
          })
          .join('');
      };

      container.innerHTML = `
        <div class="card">
          <div class="game-header-bar">
            <div>
              <h2 style="margin:0;">✍️ ${esc(tpl.heTitle || 'כתיבה – על עצמי')} <span style="font-size:0.9rem;color:var(--text-muted);">(חלק 5 במבחן)</span></h2>
              <div style="font-weight:600;color:var(--text-muted);">${esc(tpl.instructions || '')}</div>
            </div>
            <button class="btn btn-amber" id="jumpPrintWriting">🖨️ הדפס דף תרגול כתיבה</button>
          </div>

          <div class="writing-grid">
            <div>
              ${tpl.fields
                .map(
                  (f) => `
                <div class="writing-field-row">
                  <div style="font-size:0.82rem;font-weight:700;color:var(--text-muted);margin-bottom:5px;">${esc(f.heLabel)}</div>
                  <div class="writing-sentence-line en-text">
                    <span>${esc(f.prefix)}</span>
                    <input class="writing-input" data-field="${f.id}" value="${esc(draft[f.id] || '')}" placeholder="${esc(f.placeholder || '')}" />
                    <span>${esc(f.suffix)}</span>
                  </div>
                  ${
                    f.chips && f.chips.length
                      ? `<div class="chip-row">
                          ${f.chips
                            .map((ch) => `<button class="suggest-chip en-text" data-chip-field="${f.id}" data-chip-val="${esc(ch)}">${esc(ch)}</button>`)
                            .join('')}
                        </div>`
                      : ''
                  }
                </div>`
                )
                .join('')}
            </div>

            <div>
              <div class="postcard-preview">
                <h3 style="margin:0;">🌟 הכרטיס שלי באנגלית!</h3>
                <div class="postcard-text en-text" id="postcardLines"></div>
                <div style="display:flex;flex-wrap:wrap;gap:10px;">
                  <button class="btn btn-primary" id="speakMyStory">🔊 הקרא את הסיפור שלי!</button>
                  <button class="btn btn-success" id="finishWritingBtn">⭐ סיימתי לכתוב!</button>
                </div>
                <div id="writingFeedback"></div>
              </div>
            </div>
          </div>
        </div>
      `;

      renderPreview();

      container.querySelectorAll('[data-field]').forEach((inp) => {
        inp.addEventListener('input', () => {
          draft[inp.dataset.field] = inp.value;
          window.ProgressStore.saveWritingDraft(unit.id, inp.dataset.field, inp.value);
          renderPreview();
        });
      });

      container.querySelectorAll('[data-chip-field]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fid = btn.dataset.chipField;
          const val = btn.dataset.chipVal;
          draft[fid] = val;
          window.ProgressStore.saveWritingDraft(unit.id, fid, val);
          const inp = container.querySelector(`[data-field="${fid}"]`);
          if (inp) inp.value = val;
          window.AudioEngine.speak(val);
          renderPreview();
        });
      });

      container.querySelector('#speakMyStory').addEventListener('click', () => {
        window.AudioEngine.speak(buildStoryText().replace(/___/g, ''));
      });

      container.querySelector('#finishWritingBtn').addEventListener('click', () => {
        const filled = tpl.fields.filter((f) => (draft[f.id] || '').trim().length > 0).length;
        const fb = container.querySelector('#writingFeedback');
        if (filled < Math.min(4, tpl.fields.length)) {
          window.AudioEngine.playWrong();
          fb.innerHTML = `<div class="feedback-banner err">מלא לפחות 4 משפטים כדי לקבל את כוכבי הכתיבה! ✍️</div>`;
          return;
        }
        window.AudioEngine.playFanfare();
        app.launchConfetti();
        window.ProgressStore.addReward({ stars: 5, xp: 30, unitId: unit.id, skill: 'writing' });
        app.refreshStats();
        fb.innerHTML = `<div class="feedback-banner ok">🎉 מדהים! כתבת ${filled} משפטים באנגלית על עצמך! (+30 XP)</div>`;
      });

      container.querySelector('#jumpPrintWriting').addEventListener('click', () => {
        app.openTab('print', { printType: 'writing' });
      });
    },

    /* ============================================================
       8. MINI PRACTICE EXAM (ALL SKILLS COMBINED!)
       ============================================================ */
    renderMiniExam(container, unit, app) {
      let examQs = [];
      let idx = 0;
      let score = 0;
      let answered = false;

      const buildExam = () => {
        const qs = [];
        // 3 Picture vocab
        shuffle(unit.words)
          .slice(0, 3)
          .forEach((w) => {
            const opts = shuffle([w, ...shuffle(unit.words.filter((x) => x.id !== w.id)).slice(0, 3)]);
            qs.push({
              kind: 'picture',
              badge: 'חלק 1א: אוצר מילים',
              promptHtml: `<div class="big-emoji-stage">${w.emoji || '📘'}</div><div style="font-size:1.25rem;font-weight:800;">${esc(w.he)}</div>`,
              options: opts.map((o) => ({ label: o.en, value: o.id, isEn: true })),
              correct: w.id,
              speakText: w.en,
              explain: `${w.en} = ${w.he}`,
            });
          });

        // 3 Word Bank fill-in-the-blank
        shuffle(unit.fillBlanks || [])
          .slice(0, 3)
          .forEach((f) => {
            qs.push({
              kind: 'fill',
              badge: 'חלק 1ב: השלמת משפט',
              promptHtml: `<div class="sentence-display en-text">${esc(f.before)} <span class="blank-slot">_____</span> ${esc(f.after)}</div>`,
              options: shuffle(f.options).map((o) => ({ label: o, value: o.toLowerCase(), isEn: true })),
              correct: f.answer.toLowerCase(),
              speakText: `${f.before} ${f.answer} ${f.after}`,
              explain: `${f.before} ${f.answer} ${f.after}`,
            });
          });

        // 3 Q&A Match
        const qaPool = unit.qaPairs || [];
        shuffle(qaPool)
          .slice(0, 3)
          .forEach((p) => {
            const others = shuffle(qaPool.filter((x) => x.id !== p.id)).slice(0, 3);
            const opts = shuffle([p, ...others]);
            qs.push({
              kind: 'qa',
              badge: 'חלק 2: שאלות ותשובות',
              promptHtml: `<div style="font-size:0.95rem;color:var(--text-muted);font-weight:700;">בחר את התשובה המתאימה לשאלה:</div><div class="en-text" style="font-size:1.6rem;font-weight:800;margin-top:8px;">${esc(p.q)}</div>`,
              options: opts.map((o) => ({ label: o.a, value: o.id, isEn: true })),
              correct: p.id,
              speakText: p.q,
              explain: `${p.q} → ${p.a}`,
            });
          });

        // 3 Listening words
        shuffle(unit.words)
          .slice(3, 6)
          .forEach((w) => {
            const opts = shuffle([w, ...shuffle(unit.words.filter((x) => x.id !== w.id)).slice(0, 3)]);
            qs.push({
              kind: 'listen',
              badge: 'חלק 3: האזנה',
              promptHtml: `<div style="font-weight:700;margin-bottom:12px;">הקשב למילה ובחר את התשובה הנכונה:</div><button class="btn btn-primary" id="examListenBtn">🔊 השמע מילה</button>`,
              options: opts.map((o) => ({ label: `${o.emoji || ''} ${o.en} (${o.he})`, value: o.id, isEn: false })),
              correct: w.id,
              speakText: w.en,
              autoSpeak: true,
              explain: `${w.en} = ${w.he}`,
            });
          });

        // 3 Reading Comprehension questions (1 MC + 1 True/False + 1 Fill-in-the-blank) from a random Unit passage
        const passages = unit.readingPassages || [];
        if (passages.length) {
          const p = passages[Math.floor(Math.random() * passages.length)];
          const storyBoxHtml = `
            <div style="text-align:left;direction:ltr;background:#fffdf5;border:2px solid #fde68a;border-radius:14px;padding:12px 16px;margin-bottom:14px;font-size:1rem;line-height:1.65;" class="en-text">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong>${esc(p.title)}</strong>
                <button class="mini-speak-btn" id="examListenBtn" type="button">🔊 הקרא קטע</button>
              </div>
              ${p.paragraphs.map((para) => `<p style="margin:0 0 6px;">${esc(para)}</p>`).join('')}
            </div>
          `;
          const storySpeak = p.paragraphs.join(' ');
          const mcQ = p.questions.find((q) => q.type === 'mc');
          const tfQ = p.questions.find((q) => q.type === 'tf');
          const fillQ = p.questions.find((q) => q.type === 'fill');

          if (mcQ) {
            qs.push({
              kind: 'reading',
              badge: 'חלק 4: הבנת הנקרא (ברירתית)',
              promptHtml: `${storyBoxHtml}<div class="en-text" style="font-size:1.25rem;font-weight:800;">${esc(mcQ.question)}</div>`,
              options: mcQ.options.map((o, i) => ({ label: o, value: String(i), isEn: true })),
              correct: String(mcQ.answerIndex),
              speakText: storySpeak,
              explain: mcQ.options[mcQ.answerIndex],
            });
          }
          if (tfQ) {
            qs.push({
              kind: 'reading',
              badge: 'חלק 4: הבנת הנקרא (נכון / לא נכון)',
              promptHtml: `${storyBoxHtml}<div class="en-text" style="font-size:1.25rem;font-weight:800;">True or False: ${esc(tfQ.question)}</div>`,
              options: [
                { label: '✅ True (נכון)', value: 'true', isEn: false },
                { label: '❌ False (לא נכון)', value: 'false', isEn: false },
              ],
              correct: tfQ.answer ? 'true' : 'false',
              speakText: storySpeak,
              explain: (tfQ.answer ? 'True' : 'False') + (tfQ.explanation ? ' — ' + tfQ.explanation : ''),
            });
          }
          if (fillQ) {
            qs.push({
              kind: 'reading',
              badge: 'חלק 4: הבנת הנקרא (השלמת מילה)',
              promptHtml: `${storyBoxHtml}<div class="sentence-display en-text" style="font-size:1.35rem;">${esc(fillQ.before)} <span class="blank-slot">_____</span> ${esc(fillQ.after)}</div>`,
              options: shuffle(fillQ.wordBank).map((w) => ({ label: w, value: w.toLowerCase(), isEn: true })),
              correct: fillQ.answer.toLowerCase(),
              speakText: storySpeak,
              explain: `${fillQ.before} ${fillQ.answer} ${fillQ.after}`,
            });
          }
        }

        examQs = qs;
        idx = 0;
        score = 0;
        answered = false;
        draw();
      };

      const draw = () => {
        if (idx >= examQs.length) {
          const pct = Math.round((score / Math.max(1, examQs.length)) * 100);
          window.AudioEngine.playFanfare();
          app.launchConfetti();
          window.ProgressStore.addReward({ stars: 5, xp: 40, unitId: unit.id, skill: 'exam' });
          app.refreshStats();
          container.innerHTML = `
            <div class="card game-arena" style="text-align:center;">
              <div style="font-size:70px;">${pct >= 80 ? '🏆' : '🌟'}</div>
              <h2>סיימת את מבחן הדמה!</h2>
              <div style="font-size:2.4rem;font-weight:800;color:var(--primary);margin:8px 0;">${pct}%</div>
              <p style="font-size:1.15rem;font-weight:700;">ענית נכון על ${score} מתוך ${examQs.length} שאלות!</p>
              <p style="color:var(--text-muted);">${pct >= 85 ? 'אתה מוכן לגמרי למבחן! אלוף!' : 'עבודה נהדרת! תרגל עוד קצת בחלקים שבהם התבלבלת ותהיה 100% מוכן!'}</p>
              <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:14px;">
                <button class="btn btn-primary" id="retryMiniExam">עשה מבחן דמה חדש 🔄</button>
                <button class="btn btn-amber" id="goWritingAfterExam">✍️ השלם גם חלק 5: כתיבה – על עצמי</button>
              </div>
            </div>`;
          container.querySelector('#retryMiniExam').addEventListener('click', buildExam);
          container.querySelector('#goWritingAfterExam').addEventListener('click', () => app.openTab('writing'));
          return;
        }

        const q = examQs[idx];
        container.innerHTML = `
          <div class="card game-arena">
            <div class="game-header-bar">
              <div>
                <h2 style="margin:0;">🎯 מבחן דמה קצר – ${esc(unit.title)}</h2>
                <div style="font-weight:700;color:var(--text-muted);">שאלה ${idx + 1} מתוך ${examQs.length} | ${esc(q.badge)}</div>
              </div>
              <span class="stat-pill">ניקוד: ${score}/${examQs.length}</span>
            </div>

            <div class="game-prompt-box">${q.promptHtml}</div>

            <div class="options-grid">
              ${q.options
                .map(
                  (o) => `
                <button class="option-btn ${o.isEn ? 'en-text' : ''}" data-exopt="${esc(o.value)}" style="font-size:1.15rem;">
                  ${esc(o.label)}
                </button>`
                )
                .join('')}
            </div>
            <div id="examFb"></div>
          </div>
        `;

        const listenBtn = container.querySelector('#examListenBtn');
        if (listenBtn) {
          listenBtn.addEventListener('click', () => window.AudioEngine.speak(q.speakText));
        }
        if (q.autoSpeak) {
          setTimeout(() => window.AudioEngine.speak(q.speakText), 250);
        }

        container.querySelectorAll('[data-exopt]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (answered) return;
            answered = true;
            const isOk = btn.dataset.exopt === q.correct;
            container.querySelectorAll('[data-exopt]').forEach((b) => {
              b.disabled = true;
              if (b.dataset.exopt === q.correct) b.classList.add('correct');
            });
            const fb = container.querySelector('#examFb');
            if (isOk) {
              score++;
              window.AudioEngine.playCorrect();
              fb.innerHTML = `<div class="feedback-banner ok"><span>✅ תשובה נכונה! <span class="en-text">${esc(q.explain)}</span></span><button class="btn btn-success" id="nextExQ">הבא ⬅️</button></div>`;
            } else {
              btn.classList.add('wrong');
              window.AudioEngine.playWrong();
              fb.innerHTML = `<div class="feedback-banner err"><span>התשובה הנכונה: <strong class="en-text">${esc(q.explain)}</strong></span><button class="btn btn-primary" id="nextExQ">המשך ⬅️</button></div>`;
            }
            fb.querySelector('#nextExQ').addEventListener('click', () => {
              idx++;
              answered = false;
              draw();
            });
          });
        });
      };

      buildExam();
    },
  };
})();
