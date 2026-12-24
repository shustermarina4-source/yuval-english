/**
 * Rewards: badges, sticker album, parent prize goal, and the "My Summary"
 * (Wrapped-style) story that reflects the child's real progress data.
 */
(function () {
  const PS = () => window.ProgressStore;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------
     Data: skills, badges, stickers
     ------------------------------------------------------------ */
  const SKILLS = [
    { id: 'picture', name: 'תמונה ומילה', persona: 'העין החדה', blurb: 'אתה מזהה מילה ברגע שאתה רואה אותה.' },
    { id: 'fill', name: 'השלמת משפטים', persona: 'בונה המשפטים', blurb: 'אתה יודע בדיוק איזו מילה חסרה במשפט.' },
    { id: 'qa', name: 'שאלות ותשובות', persona: 'מלך השיחה', blurb: 'אתה מכיר את התשובה לכל שאלה.' },
    { id: 'listen', name: 'האזנה', persona: 'אוזן הזהב', blurb: 'שום מילה באנגלית לא בורחת לך מהאוזניים.' },
    { id: 'reading', name: 'הבנת הנקרא', persona: 'תולעת הספרים', blurb: 'אתה קורא, מבין ועונה נכון.' },
    { id: 'writing', name: 'כתיבה', persona: 'הסופר הצעיר', blurb: 'אתה כבר כותב על עצמך באנגלית.' },
    { id: 'exam', name: 'מבחן דמה', persona: 'לוחם המבחנים', blurb: 'אתה לא מפחד מאף מבחן.' },
  ];

  const BADGES = [
    { id: 'first_star', icon: '⭐', title: 'הכוכב הראשון', desc: 'קיבלת כוכב ראשון', test: (c) => c.stars >= 1 },
    { id: 'stars_25', icon: '🌟', title: 'אוסף כוכבים', desc: '25 כוכבים', test: (c) => c.stars >= 25 },
    { id: 'stars_100', icon: '💫', title: 'מאה כוכבים', desc: '100 כוכבים', test: (c) => c.stars >= 100 },
    { id: 'stars_250', icon: '🏅', title: 'מלך הכוכבים', desc: '250 כוכבים', test: (c) => c.stars >= 250 },
    { id: 'words_10', icon: '📘', title: '10 מילים ביד', desc: 'שלטת ב-10 מילים', test: (c) => c.mastered >= 10 },
    { id: 'words_30', icon: '📚', title: '30 מילים ביד', desc: 'שלטת ב-30 מילים', test: (c) => c.mastered >= 30 },
    { id: 'words_63', icon: '🎓', title: 'כל מילות הפרק', desc: 'שלטת ב-63 מילים', test: (c) => c.mastered >= 63 },
    { id: 'streak_5', icon: '🔥', title: 'חמש ברצף', desc: '5 תשובות נכונות ברצף', test: (c) => c.bestStreak >= 5 },
    { id: 'streak_10', icon: '⚡', title: 'עשר ברצף', desc: '10 תשובות נכונות ברצף', test: (c) => c.bestStreak >= 10 },
    { id: 'days_3', icon: '📅', title: 'שלושה ימי אימון', desc: 'תרגלת ב-3 ימים שונים', test: (c) => c.days >= 3 },
    { id: 'days_5', icon: '🗓️', title: 'חמישה ימי אימון', desc: 'תרגלת ב-5 ימים שונים', test: (c) => c.days >= 5 },
    { id: 'picture_15', icon: '🖼️', title: 'עין חדה', desc: '15 תשובות נכונות בתמונה ומילה', test: (c) => c.hit('picture') >= 15 },
    { id: 'fill_15', icon: '🧩', title: 'בונה משפטים', desc: '15 משפטים הושלמו נכון', test: (c) => c.hit('fill') >= 15 },
    { id: 'qa_10', icon: '💬', title: 'מלך השיחה', desc: '10 התאמות נכונות של שאלות ותשובות', test: (c) => c.hit('qa') >= 10 },
    { id: 'listen_10', icon: '🎧', title: 'אוזן חדה', desc: '10 תשובות נכונות בהאזנה', test: (c) => c.hit('listen') >= 10 },
    { id: 'reading_6', icon: '📖', title: 'קורא מצטיין', desc: '6 תשובות נכונות בהבנת הנקרא', test: (c) => c.hit('reading') >= 6 },
    { id: 'write_1', icon: '✍️', title: 'סופר צעיר', desc: 'סיימת לכתוב על עצמך', test: (c) => c.hit('writing') >= 1 },
    { id: 'exam_1', icon: '🎯', title: 'עברתי מבחן דמה', desc: 'סיימת מבחן דמה', test: (c) => c.hit('exam') >= 1 },
  ];

  const STICKERS = [
    ['🦊', 'שועל ערמומי', 3], ['🐼', 'פנדה נחמדה', 6], ['🦁', 'אריה אמיץ', 10], ['🐸', 'צפרדע קופצת', 15],
    ['🦄', 'חד קרן', 20], ['🐙', 'תמנון חכם', 28], ['🚀', 'רקטה', 36], ['🍕', 'פיצה', 45],
    ['🎸', 'גיטרה', 55], ['🐯', 'נמר', 65], ['🦖', 'דינוזאור', 78], ['🛸', 'צלחת מעופפת', 90],
    ['🏆', 'גביע', 105], ['🐬', 'דולפין', 120], ['🌈', 'קשת', 140], ['🦋', 'פרפר', 160],
    ['⚽', 'כדורגל', 185], ['🎮', 'משחק וידאו', 210], ['🐲', 'דרקון', 240], ['👑', 'כתר', 270],
    ['🌋', 'הר געש', 300], ['🧙', 'קוסם', 340], ['🪐', 'כוכב לכת', 380], ['💎', 'יהלום', 420],
  ].map(([icon, name, at]) => ({ icon, name, at }));

  function ctx() {
    const s = PS().getState();
    return {
      stars: s.stars,
      bestStreak: s.bestStreak,
      mastered: PS().getTotalMastered(),
      days: PS().getDaysCount(),
      hit: (skill) => PS().getSkillTotal(skill),
    };
  }

  /* ------------------------------------------------------------
     Reward toasts (new badge / new sticker)
     ------------------------------------------------------------ */
  const toastQueue = [];
  let toastBusy = false;

  function pumpToasts() {
    if (toastBusy || !toastQueue.length) return;
    toastBusy = true;
    const t = toastQueue.shift();
    const el = document.createElement('div');
    el.className = 'reward-toast no-print';
    el.setAttribute('role', 'status');
    el.innerHTML = `<div class="reward-toast-icon">${t.icon}</div>
      <div><div class="reward-toast-kicker">${esc(t.kicker)}</div><div class="reward-toast-title">${esc(t.title)}</div></div>`;
    document.body.appendChild(el);
    if (window.AudioEngine) window.AudioEngine.playCorrect();
    setTimeout(() => {
      el.remove();
      toastBusy = false;
      pumpToasts();
    }, 3200);
  }

  function checkNew() {
    const c = ctx();
    BADGES.forEach((b) => {
      if (b.test(c) && PS().unlockBadge(b.id)) {
        toastQueue.push({ icon: b.icon, kicker: 'תג חדש!', title: b.title });
      }
    });
    const SEEN = 'english_hero_stickers_seen';
    const have = STICKERS.filter((st) => c.stars >= st.at);
    const raw = localStorage.getItem(SEEN);
    if (raw !== null) {
      have.slice(Number(raw)).forEach((st) => toastQueue.push({ icon: st.icon, kicker: 'מדבקה חדשה באלבום!', title: st.name }));
    }
    localStorage.setItem(SEEN, String(have.length));
    pumpToasts();
  }

  /* ------------------------------------------------------------
     Prizes page
     ------------------------------------------------------------ */
  function renderPrizes(container, unit, app) {
    const s = PS().getState();
    const lvl = PS().getLevelInfo();
    const c = ctx();
    const unlockedBadges = BADGES.filter((b) => s.badges[b.id]);
    const haveStickers = STICKERS.filter((st) => s.stars >= st.at).length;
    const nextSticker = STICKERS.find((st) => s.stars < st.at);
    const goal = s.prizeGoal;
    const goalGot = goal ? Math.max(0, s.stars - goal.base) : 0;
    const goalPct = goal ? Math.min(100, Math.round((goalGot / goal.target) * 100)) : 0;

    container.innerHTML = `
      <div class="card prize-head">
        <div>
          <h2 style="margin:0 0 4px;">הפרסים שלי</h2>
          <div class="muted">כל תשובה נכונה מביאה כוכבים. כוכבים פותחים מדבקות, ומשחקים טובים פותחים תגים.</div>
        </div>
        <div class="prize-stats">
          <div class="prize-stat"><strong>${s.stars}</strong><span>כוכבים</span></div>
          <div class="prize-stat"><strong>${s.xp}</strong><span>נקודות</span></div>
          <div class="prize-stat"><strong>${unlockedBadges.length}/${BADGES.length}</strong><span>תגים</span></div>
        </div>
      </div>

      <div class="card">
        <div class="level-row"><strong>הדרגה שלי: ${esc(lvl.title)}</strong><span class="muted">${lvl.xp} / ${lvl.next} נקודות</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${lvl.pct}%"></div></div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 6px;">הפרס האמיתי שלי</h3>
        ${
          goal
            ? `<div class="goal-box">
                <div class="goal-title">${esc(goal.label)}</div>
                <div class="bar-track tall"><div class="bar-fill gold" style="width:${goalPct}%"></div></div>
                <div class="level-row"><span>${goalGot} מתוך ${goal.target} כוכבים</span><span>${goalPct}%</span></div>
                ${
                  goalGot >= goal.target
                    ? `<div class="feedback-banner ok" style="margin-top:10px;"><span>הגעת ליעד! בקש את הפרס שלך מההורים.</span><button class="btn btn-success" id="claimPrizeBtn">קיבלתי!</button></div>`
                    : `<button class="icon-btn" id="clearPrizeBtn" style="margin-top:10px;">הסר יעד</button>`
                }
              </div>`
            : `<div class="muted" style="margin-bottom:10px;">הורה: קבעו פרס אמיתי (גלידה, יציאה לפארק, משחק) ומספר כוכבים. הילד יראה כאן כמה נשאר.</div>
               <div class="goal-form">
                 <input id="goalLabel" type="text" maxlength="40" placeholder="מה הפרס? למשל: גלידה" />
                 <input id="goalTarget" type="number" min="5" max="1000" value="50" aria-label="מספר כוכבים" />
                 <button class="btn btn-primary" id="saveGoalBtn">קבע יעד</button>
               </div>`
        }
      </div>

      <div class="card">
        <h3 style="margin:0 0 4px;">אלבום המדבקות (${haveStickers}/${STICKERS.length})</h3>
        <div class="muted" style="margin-bottom:12px;">${
          nextSticker ? `המדבקה הבאה: עוד ${nextSticker.at - s.stars} כוכבים` : 'אספת את כל המדבקות!'
        }</div>
        <div class="sticker-grid">
          ${STICKERS.map((st) =>
            s.stars >= st.at
              ? `<button class="sticker got" data-sticker="${esc(st.name)}"><span class="sticker-icon">${st.icon}</span><span class="sticker-name">${esc(st.name)}</span></button>`
              : `<div class="sticker locked"><span class="sticker-icon">?</span><span class="sticker-name">ב-${st.at} כוכבים</span></div>`
          ).join('')}
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 12px;">התגים שלי</h3>
        <div class="badge-grid">
          ${BADGES.map((b) => {
            const got = !!s.badges[b.id];
            return `<div class="badge ${got ? 'got' : 'locked'}">
              <div class="badge-icon">${got ? b.icon : '🔒'}</div>
              <div class="badge-title">${esc(b.title)}</div>
              <div class="badge-desc">${esc(b.desc)}</div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="card summary-promo">
        <div>
          <h3 style="margin:0 0 4px;">הסיכום שלי</h3>
          <div class="muted">סרט קצר עם כל מה שהשגת: כוכבים, מילים, החוזקות שלך ומה כדאי לחזק.</div>
        </div>
        <button class="btn btn-primary" id="openWrappedBtn">צפה בסיכום</button>
      </div>
    `;

    container.querySelectorAll('[data-sticker]').forEach((b) =>
      b.addEventListener('click', () => {
        window.AudioEngine.playClick();
        b.classList.remove('wiggle');
        void b.offsetWidth;
        b.classList.add('wiggle');
      })
    );
    const save = container.querySelector('#saveGoalBtn');
    if (save)
      save.addEventListener('click', () => {
        const label = container.querySelector('#goalLabel').value.trim();
        if (!label) {
          container.querySelector('#goalLabel').focus();
          return;
        }
        PS().setPrizeGoal(label, container.querySelector('#goalTarget').value);
        renderPrizes(container, unit, app);
      });
    const clear = container.querySelector('#clearPrizeBtn');
    if (clear)
      clear.addEventListener('click', () => {
        PS().clearPrizeGoal();
        renderPrizes(container, unit, app);
      });
    const claim = container.querySelector('#claimPrizeBtn');
    if (claim)
      claim.addEventListener('click', () => {
        PS().clearPrizeGoal();
        window.AudioEngine.playFanfare();
        app.launchConfetti();
        renderPrizes(container, unit, app);
      });
    container.querySelector('#openWrappedBtn').addEventListener('click', () => openWrapped(app));
  }

  /* ------------------------------------------------------------
     "My Summary" — Wrapped-style story
     ------------------------------------------------------------ */
  function computeSummary(unit) {
    const s = PS().getState();
    const hits = s.skillPoints[unit.id] || {};
    const misses = s.skillMisses[unit.id] || {};
    const wHits = s.wordHits[unit.id] || {};
    const wMiss = s.wordMisses[unit.id] || {};
    const byId = new Map((unit.words || []).map((w) => [w.id, w]));

    let hitSum = 0;
    let missSum = 0;
    SKILLS.forEach((k) => {
      hitSum += hits[k.id] || 0;
      missSum += misses[k.id] || 0;
    });
    const attempts = hitSum + missSum;
    const accuracy = attempts ? hitSum / attempts : 0;

    const skillRows = SKILLS.map((k) => {
      const h = hits[k.id] || 0;
      const m = misses[k.id] || 0;
      return { ...k, hits: h, misses: m, score: h * (h + m ? h / (h + m) : 0) };
    });
    const best = skillRows.filter((k) => k.hits > 0).sort((a, b) => b.score - a.score)[0] || null;

    const toWords = (obj, filter) =>
      Object.entries(obj)
        .filter(([id, n]) => byId.has(id) && n > 0 && (!filter || filter(id, n)))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id, n]) => ({ ...byId.get(id), n }));

    const total = (unit.words || []).length;
    const mastered = PS().getMasteredCount(unit.id);
    const days = PS().getDaysCount();
    const masteredPct = total ? mastered / total : 0;
    const readiness = Math.round(100 * (0.5 * masteredPct + 0.35 * accuracy + 0.15 * Math.min(1, days / 5)));

    return {
      s, total, mastered, masteredPct, days, attempts, hitSum, accuracy, skillRows, best, readiness,
      topWords: toWords(wHits),
      toPractice: toWords(wMiss, (id, n) => n >= (wHits[id] || 0)),
      badges: BADGES.filter((b) => s.badges[b.id]),
      level: PS().getLevelInfo(),
    };
  }

  function openWrapped(app) {
    const unit = app.getCurrentUnit();
    const old = document.getElementById('wrappedOverlay');
    if (old) old.remove();

    const slideFns = [
      // 0 intro
      (d) => ({
        theme: 'w-blue',
        html: `<div class="w-kicker">הסיכום שלי</div>
          <h2 class="w-title">${esc(unit.title)}</h2>
          <p class="w-sub">בוא נראה מה השגת באנגלית</p>
          <label class="w-name">איך קוראים לך?
            <input id="wName" type="text" maxlength="20" value="${esc(d.s.studentName)}" placeholder="השם שלך" />
          </label>
          ${d.s.stars < 5 ? `<p class="w-note">עוד לא שיחקת הרבה. זו תצוגה מקדימה, וכל משחק יוסיף לסיכום.</p>` : ''}`,
        onEnter(root) {
          root.querySelector('#wName').addEventListener('input', (e) => PS().setStudentName(e.target.value));
        },
      }),
      // 1 stars
      (d) => ({
        theme: 'w-yellow',
        html: `<div class="w-kicker">צברת</div>
          <div class="w-big" data-count="${d.s.stars}">0</div>
          <div class="w-label">כוכבים</div>
          <p class="w-sub">ועוד ${d.s.xp} נקודות. הדרגה שלך: <strong>${esc(d.level.title)}</strong></p>`,
      }),
      // 2 words ring
      (d) => {
        const R = 70;
        const C = 2 * Math.PI * R;
        return {
          theme: 'w-green',
          html: `<div class="w-kicker">אוצר המילים</div>
            <div class="w-ring-wrap">
              <svg viewBox="0 0 180 180" class="w-ring" aria-hidden="true">
                <circle class="ring-bg" cx="90" cy="90" r="${R}"></circle>
                <circle class="ring-fg" cx="90" cy="90" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-target="${C * (1 - d.masteredPct)}"></circle>
              </svg>
              <div class="w-ring-num"><span data-count="${d.mastered}">0</span><small>מתוך ${d.total}</small></div>
            </div>
            <p class="w-sub">${
              d.mastered === 0
                ? 'סמן כוכב על מילים שאתה יודע, והן יתמלאו כאן.'
                : d.mastered >= d.total
                ? 'אתה שולט בכל מילות הפרק!'
                : `אתה שולט ב-${Math.round(d.masteredPct * 100)}% ממילות הפרק.`
            }</p>`,
          onEnter(root) {
            const fg = root.querySelector('.ring-fg');
            requestAnimationFrame(() => requestAnimationFrame(() => (fg.style.strokeDashoffset = fg.dataset.target)));
          },
        };
      },
      // 3 personality
      (d) => {
        const maxHits = Math.max(1, ...d.skillRows.map((k) => k.hits));
        return {
          theme: 'w-purple',
          html: `<div class="w-kicker">האישיות שלך באנגלית</div>
            <h2 class="w-title">${d.best ? esc(d.best.persona) : 'הרפתקן המילים'}</h2>
            <p class="w-sub">${d.best ? esc(d.best.blurb) : 'שחק עוד כמה משחקים כדי שנגלה במה אתה הכי חזק.'}</p>
            <div class="w-bars">
              ${d.skillRows
                .map(
                  (k) => `<div class="w-bar-row"><span>${esc(k.name)}</span>
                    <div class="w-bar"><i data-w="${Math.round((k.hits / maxHits) * 100)}"></i></div><b>${k.hits}</b></div>`
                )
                .join('')}
            </div>`,
          onEnter(root) {
            requestAnimationFrame(() =>
              requestAnimationFrame(() => root.querySelectorAll('.w-bar i').forEach((i) => (i.style.width = i.dataset.w + '%')))
            );
          },
        };
      },
      // 4 top words
      (d) => ({
        theme: 'w-coral',
        html: `<div class="w-kicker">המילים שהכי הצלחת בהן</div>
          ${
            d.topWords.length
              ? `<ol class="w-rank">${d.topWords
                  .map((w) => `<li><span class="w-rank-emoji">${w.emoji || ''}</span><span class="en-text w-rank-en">${esc(w.en)}</span><span class="w-rank-he">${esc(w.he)}</span></li>`)
                  .join('')}</ol>`
              : `<p class="w-sub">עוד אין מספיק נתונים. שחק בתמונה ומילה, בהשלמת משפטים ובהאזנה.</p>`
          }`,
      }),
      // 5 to practice
      (d) => ({
        theme: 'w-teal',
        html: `<div class="w-kicker">המשימה הבאה שלך</div>
          ${
            d.toPractice.length
              ? `<p class="w-sub">המילים האלה עוד מתחמקות. עוד סיבוב או שניים והן שלך:</p>
                 <ol class="w-rank">${d.toPractice
                   .map((w) => `<li><span class="w-rank-emoji">${w.emoji || ''}</span><span class="en-text w-rank-en">${esc(w.en)}</span><span class="w-rank-he">${esc(w.he)}</span></li>`)
                   .join('')}</ol>`
              : `<h2 class="w-title">אין מילים בעייתיות</h2><p class="w-sub">בינתיים אין מילה שחוזרת על עצמה בטעויות. המשך כך.</p>`
          }`,
      }),
      // 6 consistency
      (d) => ({
        theme: 'w-orange',
        html: `<div class="w-kicker">ההתמדה שלך</div>
          <div class="w-grid">
            <div><div class="w-num" data-count="${d.days}">0</div><div class="w-label">ימי אימון</div></div>
            <div><div class="w-num" data-count="${d.s.bestStreak}">0</div><div class="w-label">הרצף הכי ארוך</div></div>
            <div><div class="w-num" data-count="${d.attempts}">0</div><div class="w-label">תשובות</div></div>
            <div><div class="w-num" data-count="${Math.round(d.accuracy * 100)}" data-suffix="%">0%</div><div class="w-label">דיוק</div></div>
          </div>`,
      }),
      // 7 badges
      (d) => ({
        theme: 'w-pink',
        html: `<div class="w-kicker">התגים שאספת</div>
          <div class="w-big" data-count="${d.badges.length}">0</div>
          <div class="w-label">מתוך ${BADGES.length}</div>
          <div class="w-badges">${d.badges.map((b) => `<span title="${esc(b.title)}">${b.icon}</span>`).join('') || '<p class="w-sub">התג הראשון מחכה לך במשחק הבא.</p>'}</div>`,
      }),
      // 8 certificate
      (d) => {
        const name = d.s.studentName || 'אלוף';
        const msg =
          d.readiness >= 80
            ? 'אתה מוכן למבחן. כל הכבוד!'
            : d.readiness >= 50
            ? 'אתה בדרך הנכונה. עוד כמה אימונים ותהיה מוכן.'
            : 'התחלה טובה. אימון קצר בכל יום יעשה את ההבדל.';
        return {
          theme: 'w-navy',
          cert: true,
          html: `<div class="cert">
              <div class="cert-kicker">תעודת הצטיינות</div>
              <div class="cert-name">${esc(name)}</div>
              <div class="cert-line">${esc(unit.title)}</div>
              <div class="cert-ready"><span data-count="${d.readiness}" data-suffix="%">0%</span><small>הערכת מוכנות למבחן</small></div>
              <p class="cert-msg">${msg}</p>
              <div class="cert-facts">${d.s.stars} כוכבים · ${d.mastered}/${d.total} מילים · ${d.badges.length} תגים</div>
              <div class="cert-date">${new Date().toLocaleDateString('he-IL')}</div>
              <div class="cert-note">ההערכה מבוססת על האימונים באתר בלבד.</div>
            </div>
            <div class="cert-actions">
              <button class="btn btn-amber" id="certPrint">הדפס תעודה</button>
              <button class="btn btn-success" id="certClose">סיום</button>
            </div>`,
          onEnter(root, close) {
            root.querySelector('#certClose').addEventListener('click', close);
            root.querySelector('#certPrint').addEventListener('click', () => {
              document.body.classList.add('print-cert');
              window.print();
            });
            app.launchConfetti();
          },
        };
      },
    ];

    const overlay = document.createElement('div');
    overlay.id = 'wrappedOverlay';
    overlay.className = 'wrapped-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'הסיכום שלי');
    overlay.innerHTML = `
      <div class="wrapped-top">
        <div class="wrapped-dots">${slideFns.map(() => '<i></i>').join('')}</div>
        <button class="wrapped-close" id="wClose">סגור ✕</button>
      </div>
      <div class="wrapped-stage" id="wStage"></div>
      <div class="wrapped-nav">
        <button class="btn btn-outline" id="wPrev">הקודם</button>
        <button class="btn btn-amber" id="wNext">הבא</button>
      </div>`;
    document.body.appendChild(overlay);
    document.body.classList.add('wrapped-open');

    let idx = 0;
    const stage = overlay.querySelector('#wStage');

    const close = () => {
      overlay.remove();
      document.body.classList.remove('wrapped-open', 'print-cert');
      document.removeEventListener('keydown', onKey);
      window.AudioEngine.stopSpeech();
    };

    const countUp = (root) => {
      root.querySelectorAll('[data-count]').forEach((el) => {
        const target = Number(el.dataset.count) || 0;
        const suffix = el.dataset.suffix || '';
        if (reduceMotion() || target === 0) {
          el.textContent = target + suffix;
          return;
        }
        const start = performance.now();
        const dur = 900;
        const tick = (now) => {
          const p = Math.min(1, (now - start) / dur);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
          if (p < 1 && document.body.contains(el)) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    };

    const show = (i) => {
      idx = Math.max(0, Math.min(slideFns.length - 1, i));
      const slide = slideFns[idx](computeSummary(unit));
      overlay.className = `wrapped-overlay ${slide.theme}`;
      stage.innerHTML = `<div class="wrapped-slide ${slide.cert ? 'cert-slide' : ''}">${slide.html}</div>`;
      overlay.querySelectorAll('.wrapped-dots i').forEach((dot, n) => dot.classList.toggle('on', n <= idx));
      overlay.querySelector('#wPrev').style.visibility = idx === 0 ? 'hidden' : 'visible';
      overlay.querySelector('#wNext').style.display = idx === slideFns.length - 1 ? 'none' : '';
      countUp(stage);
      if (slide.onEnter) slide.onEnter(stage, close);
      window.AudioEngine.playClick();
    };

    const onKey = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx + 1); // RTL: next is to the left
      else if (e.key === 'ArrowRight') show(idx - 1);
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('afterprint', () => document.body.classList.remove('print-cert'));

    overlay.querySelector('#wClose').addEventListener('click', close);
    overlay.querySelector('#wNext').addEventListener('click', () => show(idx + 1));
    overlay.querySelector('#wPrev').addEventListener('click', () => show(idx - 1));
    show(0);
  }

  window.RewardsUI = { renderPrizes, openWrapped, checkNew };
})();
