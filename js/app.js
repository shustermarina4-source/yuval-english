/**
 * Main Application Controller
 * Manages unit selection, dashboard, navigation tabs, gamification HUD, and confetti.
 */
(function () {
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const TABS = [
    { id: 'home', label: '🏠 בית', isPrint: false },
    { id: 'flashcards', label: '🃏 כרטיסיות', isPrint: false },
    { id: 'picture', label: '🖼️ תמונה ומילה', isPrint: false },
    { id: 'fill', label: '🧩 השלמת משפטים', isPrint: false },
    { id: 'qa', label: '💬 שאלות ותשובות', isPrint: false },
    { id: 'listen', label: '🎧 האזנה', isPrint: false },
    { id: 'reading', label: '📖 הבנת הנקרא', isPrint: false },
    { id: 'writing', label: '✍️ על עצמי', isPrint: false },
    { id: 'exam', label: '🎯 מבחן דמה', isPrint: false },
    { id: 'prizes', label: '🏆 הפרסים שלי', isPrint: false },
    { id: 'print', label: '🖨️ הדפסה', isPrint: true },
  ];

  let currentUnitId = localStorage.getItem('english_hero_active_unit') || 'jet2-unit-1';
  let currentTab = 'home';

  const app = {
    getCurrentUnit() {
      return window.UnitRegistry.getUnitById(currentUnitId);
    },

    selectUnit(unitId) {
      currentUnitId = unitId;
      localStorage.setItem('english_hero_active_unit', unitId);
      this.renderUnitSelector();
      this.openTab('home');
    },

    refreshStats() {
      const state = window.ProgressStore.getState();
      const lvl = window.ProgressStore.getLevelInfo();
      const starEl = document.getElementById('hudStars');
      const lvlEl = document.getElementById('hudLevel');
      if (starEl) starEl.textContent = `★ ${state.stars}`;
      if (lvlEl) lvlEl.textContent = `${lvl.title} (${state.xp} XP)`;
      if (window.RewardsUI) window.RewardsUI.checkNew();
    },

    launchConfetti() {
      this.showSmile();
      const colors = ['#4f46e5', '#06b6d4', '#f59e0b', '#22c55e', '#ec4899'];
      for (let i = 0; i < 36; i++) {
        const div = document.createElement('div');
        div.className = 'confetti-piece';
        div.style.left = Math.random() * 100 + 'vw';
        div.style.background = colors[i % colors.length];
        div.style.animationDelay = Math.random() * 0.35 + 's';
        div.style.transform = `rotate(${Math.random() * 360}deg)`;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 1700);
      }
    },

    // Shown after every finished game: big smiley + short cheer + little chirp
    showSmile() {
      const faces = ['😄', '😁', '🤩', '😎', '😃'];
      const cheers = ['כל הכבוד!', 'יופי של עבודה!', 'אלוף!', 'מדהים!', 'אתה באשה!', 'וואו, מעולה!'];
      const old = document.getElementById('smileToast');
      if (old) old.remove();
      const el = document.createElement('div');
      el.id = 'smileToast';
      el.className = 'smile-toast no-print';
      el.setAttribute('role', 'status');
      el.innerHTML = `<div class="smile-face">${faces[Math.floor(Math.random() * faces.length)]}</div><div class="smile-text">${cheers[Math.floor(Math.random() * cheers.length)]}</div>`;
      document.body.appendChild(el);
      window.AudioEngine.playSmile();
      setTimeout(() => el.remove(), 2600);
    },

    renderUnitSelector() {
      const sel = document.getElementById('unitSelector');
      const all = window.UnitRegistry.getAllUnits();
      if (!all.some((u) => u.id === currentUnitId) && all.length) {
        currentUnitId = all[0].id;
      }
      sel.innerHTML = all
        .map((u) => `<option value="${esc(u.id)}" ${u.id === currentUnitId ? 'selected' : ''}>${esc(u.title)}</option>`)
        .join('');
    },

    renderNavTabs() {
      const nav = document.getElementById('navTabs');
      nav.innerHTML = TABS.map(
        (t) =>
          `<button class="nav-tab ${t.isPrint ? 'print-tab' : ''} ${currentTab === t.id ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
      ).join('');

      nav.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.AudioEngine.playClick();
          this.openTab(btn.dataset.tab);
        });
      });
    },

    openTab(tabId, opts = {}) {
      window.AudioEngine.stopSpeech();
      currentTab = tabId;
      this.renderNavTabs();
      const unit = this.getCurrentUnit();
      const root = document.getElementById('appContent');

      if (tabId === 'home') return this.renderHome(root, unit);
      if (tabId === 'flashcards') return window.GameViews.renderFlashcards(root, unit, this);
      if (tabId === 'picture') return window.GameViews.renderPictureGame(root, unit, this);
      if (tabId === 'fill') return window.GameViews.renderFillBlankGame(root, unit, this);
      if (tabId === 'qa') return window.GameViews.renderQAGame(root, unit, this);
      if (tabId === 'listen') return window.GameViews.renderListeningGame(root, unit, this);
      if (tabId === 'reading') return window.GameViews.renderReadingGame(root, unit, this);
      if (tabId === 'writing') return window.GameViews.renderWritingGame(root, unit, this);
      if (tabId === 'exam') return window.GameViews.renderMiniExam(root, unit, this);
      if (tabId === 'print') return window.PrintCenter.render(root, unit, opts);
      if (tabId === 'prizes') return window.RewardsUI.renderPrizes(root, unit, this);
    },

    renderHome(container, unit) {
      const mastered = window.ProgressStore.getMasteredCount(unit.id);
      const totalWords = (unit.words || []).length;
      const pct = totalWords ? Math.round((mastered / totalWords) * 100) : 0;
      const lvl = window.ProgressStore.getLevelInfo();

      const skillTiles = [
        {
          tab: 'flashcards',
          icon: '🃏',
          bg: '#eef2ff',
          tag: `${totalWords} מילים`,
          title: 'כרטיסיות ומילון קולי',
          desc: 'כל המילים של הפרק מחולקות לפי Parts 1–5 עם הקראה קולית, אימוג׳י ומשפטי דוגמה.',
          stat: `שולט ב-${mastered}/${totalWords}`,
        },
        {
          tab: 'picture',
          icon: '🖼️',
          bg: '#ecfeff',
          tag: 'חלק 1א במבחן',
          title: 'התאמת מילה לתמונה + זיכרון',
          desc: 'זיהוי מילים לפי תמונות + משחק זיכרון כיפי לכל חלקי הפרק.',
          stat: `תרגולים: ${window.ProgressStore.getSkillCount(unit.id, 'picture')}`,
        },
        {
          tab: 'fill',
          icon: '🧩',
          bg: '#fffbeb',
          tag: 'חלק 1ב במבחן',
          title: 'השלמת משפט ממחסן מילים',
          desc: 'השלם משפטים אמיתיים באנגלית בעזרת מחסן מילים והאזן למשפט המלא.',
          stat: `תרגולים: ${window.ProgressStore.getSkillCount(unit.id, 'fill')}`,
        },
        {
          tab: 'qa',
          icon: '💬',
          bg: '#fce7f3',
          tag: 'חלק 2 במבחן',
          title: 'התאמת שאלות ותשובות',
          desc: 'חיבור השאלות והתשובות מהחוברת הירוקה (עמ׳ 26, 36, 46, 56, 66).',
          stat: `תרגולים: ${window.ProgressStore.getSkillCount(unit.id, 'qa')}`,
        },
        {
          tab: 'listen',
          icon: '🎧',
          bg: '#dcfce7',
          tag: 'חלק 3 במבחן',
          title: 'משחק האזנה (מילים ומשפטים)',
          desc: 'הקשב למילה או משפט באנגלית (בקצב רגיל או איטי 🐢) ובחר את התשובה הנכונה.',
          stat: `תרגולים: ${window.ProgressStore.getSkillCount(unit.id, 'listen')}`,
        },
        {
          tab: 'reading',
          icon: '📖',
          bg: '#f3e8ff',
          tag: 'חלק 4 במבחן',
          title: 'הבנת הנקרא',
          desc: 'קטעי קריאה קצרים עם הקראה בקול, תרגום בלחיצה ושאלות אמריקאיות, נכון/לא נכון והשלמה.',
          stat: `תרגולים: ${window.ProgressStore.getSkillCount(unit.id, 'reading')}`,
        },
        {
          tab: 'writing',
          icon: '✍️',
          bg: '#ffedd5',
          tag: 'חלק 5 במבחן',
          title: 'כתיבה – על עצמי (About Me)',
          desc: 'בנה את הכרטיס האישי שלך באנגלית לפי התבנית של המבחן ושמע אותו מוקרא בקול!',
          stat: `תרגולים: ${window.ProgressStore.getSkillCount(unit.id, 'writing')}`,
        },
        {
          tab: 'exam',
          icon: '🎯',
          bg: '#fee2e2',
          tag: 'סימולציה מלאה!',
          title: 'מבחן דמה (חלקים 1–4)',
          desc: '15 שאלות מעורבות: אוצר מילים, השלמת משפטים, שאלות ותשובות, האזנה והבנת הנקרא!',
          stat: `מבחנים: ${window.ProgressStore.getSkillCount(unit.id, 'exam')}`,
        },
      ];

      container.innerHTML = `
        <div class="hero-banner">
          <div style="max-width:660px;">
            <div class="hero-badge">
              ${esc(unit.badge || 'מוכנים למבחן!')}
            </div>
            <h2>${esc(unit.title)}</h2>
            <p>${esc(unit.subtitle || '')}</p>
            ${
              unit.examInfo && unit.examInfo.dates
                ? `<div class="exam-dates-row">
                    ${unit.examInfo.dates.map((d) => `<span class="exam-date-chip">📅 ${esc(d.label)}: ${esc(d.dateText)}</span>`).join('')}
                  </div>`
                : ''
            }
          </div>

          <div class="hero-progress-box">
            <div style="font-weight:800;font-size:1rem;">שליטה באוצר המילים</div>
            <div class="progress-bar-track">
              <div class="progress-bar-fill" style="width:${pct}%;"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;">
              <span>${mastered} מתוך ${totalWords} מילים</span>
              <span>${pct}%</span>
            </div>
            <div style="margin-top:8px;font-size:0.86rem;opacity:0.95;">דרגה נוכחית: <strong>${esc(lvl.title)}</strong></div>
            <button class="btn btn-amber" id="homeOpenWrapped" style="margin-top:12px;width:100%;">הסיכום שלי</button>
          </div>
        </div>

        <div class="games-grid">
          ${skillTiles
            .map(
              (t) => `
            <button class="game-tile" data-go-tab="${t.tab}">
              <span class="tile-label">${esc(t.tag)}</span>
              <h3>${esc(t.title)}</h3>
              <p>${esc(t.desc)}</p>
              <div class="game-tile-footer">
                <span>${esc(t.stat)}</span>
                <span>בוא נשחק ←</span>
              </div>
            </button>`
            )
            .join('')}
        </div>

        <div class="card print-promo">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
            <div>
              <h3 style="margin:0 0 4px;">רוצים לתרגל גם על נייר?</h3>
              <div style="color:#7c2d12;font-weight:600;">היכנסו למרכז ההדפסה להפקת דפי עבודה נקיים (מילון, תמונות, משפטים, שאלות ותשובות, האזנה עם דף הקראה להורה, הבנת הנקרא, כתיבה על עצמי או חבילת מבחן מלאה!).</div>
            </div>
            <button class="btn btn-primary" id="homeOpenPrint">פתח מרכז הדפסה</button>
          </div>
        </div>

        ${
          unit.examInfo
            ? `<div class="card">
                <h3 style="margin:0 0 8px;">📋 מה כולל המבחן? (${esc(unit.examInfo.teacher || '')})</h3>
                <div style="color:var(--text-muted);font-weight:600;margin-bottom:12px;">${esc(unit.examInfo.pagesScope || '')}</div>
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:16px;">
                  ${(unit.examInfo.sections || [])
                    .map(
                      (s) => `
                    <div style="background:var(--surface-soft);border:1.5px solid var(--border);border-radius:14px;padding:12px;">
                      <div style="font-weight:800;color:var(--primary-dark);">${s.num}. ${esc(s.title)}</div>
                      <div style="font-size:0.86rem;color:var(--text-muted);margin-top:3px;">${esc(s.desc)}</div>
                    </div>`
                    )
                    .join('')}
                </div>
                ${
                  unit.examInfo.tip
                    ? `<div style="background:var(--amber-soft);border:1.5px solid #fde68a;border-radius:12px;padding:10px 14px;font-weight:700;color:#92400e;margin-bottom:14px;">
                        💡 טיפ מהמורה: ${esc(unit.examInfo.tip)}
                      </div>`
                    : ''
                }
                ${
                  unit.examInfo.wordwallLinks && unit.examInfo.wordwallLinks.length
                    ? `<h4 style="margin:12px 0 6px;">🔗 קישורי Wordwall נוספים מדף המבחן של המורה:</h4>
                       <div class="wordwall-grid">
                         ${unit.examInfo.wordwallLinks
                           .map(
                             (l) =>
                               `<a class="wordwall-link" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">
                                 <span>${esc(l.label)}</span><span>↗️</span>
                               </a>`
                           )
                           .join('')}
                       </div>`
                    : ''
                }
              </div>`
            : ''
        }
      `;

      container.querySelectorAll('[data-go-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          window.AudioEngine.playClick();
          this.openTab(b.dataset.goTab);
        });
      });

      const prBtn = container.querySelector('#homeOpenPrint');
      if (prBtn) prBtn.addEventListener('click', () => this.openTab('print'));
      const wrBtn = container.querySelector('#homeOpenWrapped');
      if (wrBtn) wrBtn.addEventListener('click', () => window.RewardsUI.openWrapped(this));
    },

    init() {
      this.renderUnitSelector();
      this.refreshStats();
      this.openTab('home');

      document.getElementById('unitSelector').addEventListener('change', (e) => {
        this.selectUnit(e.target.value);
      });

      document.getElementById('brandHome').addEventListener('click', () => {
        this.openTab('home');
      });

      document.getElementById('openUnitEditorBtn').addEventListener('click', () => {
        window.UnitEditor.open(this);
      });

      const muteBtn = document.getElementById('muteToggleBtn');
      const syncMuteLabel = () => {
        muteBtn.textContent = window.AudioEngine.isMuted() ? '🔇 שקט' : '🔊 צליל';
      };
      syncMuteLabel();
      muteBtn.addEventListener('click', () => {
        window.AudioEngine.toggleMute();
        syncMuteLabel();
      });
    },
  };

  document.addEventListener('DOMContentLoaded', () => app.init());
  window.EnglishApp = app;
})();
