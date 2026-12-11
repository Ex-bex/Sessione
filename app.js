(() => {
  "use strict";

  const DATA = window.SESSION_DATA;
  if (!DATA || !Array.isArray(DATA.subjects)) {
    document.body.innerHTML =
      '<div style="padding:32px;font-family:sans-serif">Ошибка загрузки <code>data/questions.js</code>. Убедитесь, что файл существует.</div>';
    return;
  }

  const STORAGE_KEY = "sessione_prep_state_v1";
  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  const MODE_LABELS = {
    prep: "Подготовка · ответ виден",
    exam1: "Экзамен v1 · ПДД свет",
    exam2: "Экзамен v2 · Строгий",
  };

  // ---------------- Exam Schedule Data ----------------
  const EXAM_SCHEDULE = [
    {
      id: "ex1",
      date: "2026-12-14",
      dateLabel: "14 декабря",
      dateShort: "14 дек",
      dayRu: "Понедельник",
      dayShort: "Пн",
      dayKz: "Дүйсенбі",
      timeStart: "09:00",
      timeEnd: "09:50",
      titleMain: "Методы оптимизации",
      titleSub: "Оңтайландыру әдістері",
      teacher: "Абдусалиев Нурислам Алдияруғли",
      formatKind: "other",
      formatRu: "Другое (Басқа)",
      buildingRu: "",
      buildingKz: "",
      isBuilding4: false,
      room: "",
      subjectId: null,
    },
    {
      id: "ex2",
      date: "2026-12-14",
      dateLabel: "14 декабря",
      dateShort: "14 дек",
      dayRu: "Понедельник",
      dayShort: "Пн",
      dayKz: "Дүйсенбі",
      timeStart: "14:00",
      timeEnd: "14:50",
      titleMain: "Английский язык · Foreign Language",
      titleSub: "Кәсіби бағытталған шетел тілі",
      teacher: "Сүлеймен Олжас Мұратұлы",
      formatKind: "test",
      formatRu: "Комп. тест",
      buildingRu: "Главный корпус",
      buildingKz: "Бас оқу ғимараты",
      isBuilding4: false,
      room: "320",
      subjectId: "pdf5",
    },
    {
      id: "ex3",
      date: "2026-12-15",
      dateLabel: "15 декабря",
      dateShort: "15 дек",
      dayRu: "Вторник",
      dayShort: "Вт",
      dayKz: "Сейсенбі",
      timeStart: "09:00",
      timeEnd: "09:50",
      titleMain: "Технология программирования (C#)",
      titleSub: "Бағдарламалау технологиясы",
      teacher: "Ельбергенова Газиза Жумашевна",
      formatKind: "test",
      formatRu: "Комп. тест",
      buildingRu: "Главный корпус",
      buildingKz: "Бас оқу ғимараты",
      isBuilding4: false,
      room: "339",
      subjectId: "tp",
    },
    {
      id: "ex4",
      date: "2026-12-17",
      dateLabel: "17 декабря",
      dateShort: "17 дек",
      dayRu: "Четверг",
      dayShort: "Чт",
      dayKz: "Бейсенбі",
      timeStart: "09:00",
      timeEnd: "10:00",
      titleMain: "Мамандыққа кіріспе",
      titleSub: "Введение в специальность",
      teacher: "Изтаев Жалгасбек Дулатович",
      formatKind: "oral",
      formatRu: "Устный",
      buildingRu: "Корпус №4 (Г)",
      buildingKz: "№4 оқу ғимараты (Г)",
      isBuilding4: true,
      room: "705",
      subjectId: "pdf7",
    },
    {
      id: "ex5",
      date: "2026-12-18",
      dateLabel: "18 декабря",
      dateShort: "18 дек",
      dayRu: "Пятница",
      dayShort: "Пт",
      dayKz: "Жұма",
      timeStart: "12:20",
      timeEnd: "13:10",
      titleMain: "Проф. русский (казахский) язык",
      titleSub: "Кәсіби қазақ (орыс) тілі",
      teacher: "Айтмамбетов Фарход Умирзакович",
      formatKind: "test",
      formatRu: "Комп. тест",
      buildingRu: "Главный корпус",
      buildingKz: "Бас оқу ғимараты",
      isBuilding4: false,
      room: "332",
      subjectId: "pdf4",
    },
    {
      id: "ex6",
      date: "2026-12-21",
      dateLabel: "21 декабря",
      dateShort: "21 дек",
      dayRu: "Понедельник",
      dayShort: "Пн",
      dayKz: "Дүйсенбі",
      timeStart: "09:00",
      timeEnd: "10:00",
      titleMain: "Ақырлы құрылымдар мен ақпаратты кодтау",
      titleSub: "Конечные структуры и кодирование информации",
      teacher: "Көпжасарова Асылзат Ауезқызы",
      formatKind: "oral",
      formatRu: "Устный",
      buildingRu: "Корпус №4 (Г)",
      buildingKz: "№4 оқу ғимараты (Г)",
      isBuilding4: true,
      room: "603",
      subjectId: "pdf10",
    },
    {
      id: "ex7",
      date: "2026-12-23",
      dateLabel: "23 декабря",
      dateShort: "23 дек",
      dayRu: "Среда",
      dayShort: "Ср",
      dayKz: "Сәрсенбі",
      timeStart: "09:00",
      timeEnd: "09:50",
      titleMain: "Мәдениеттану және психология",
      titleSub: "Культурология и психология",
      teacher: "Төлеу Әлішер Серікұлы, Есенова Сандугаш Рахимжановна",
      formatKind: "test",
      formatRu: "Комп. тест",
      buildingRu: "Главный корпус",
      buildingKz: "Бас оқу ғимараты",
      isBuilding4: false,
      room: "301",
      subjectId: "kult",
    },
    {
      id: "ex8",
      date: "2026-12-25",
      dateLabel: "25 декабря",
      dateShort: "25 дек",
      dayRu: "Пятница",
      dayShort: "Пт",
      dayKz: "Жұма",
      timeStart: "15:40",
      timeEnd: "16:30",
      titleMain: "Java ортасында бағдарламалау",
      titleSub: "Программирование на Java",
      teacher: "Ельбергенова Газиза Жумашевна",
      formatKind: "test",
      formatRu: "Комп. тест",
      buildingRu: "Главный корпус",
      buildingKz: "Бас оқу ғимараты",
      isBuilding4: false,
      room: "339",
      subjectId: "pdf9",
    },
  ];

  const EXAM_BY_SUBJECT = new Map(
    EXAM_SCHEDULE.filter((e) => e.subjectId).map((e) => [e.subjectId, e])
  );

  // ---------------- Persistent Store ----------------
  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          theme: parsed.theme || "light",
          preferredMode: parsed.preferredMode || "prep",
          solved: parsed.solved || {},     // { [qId]: true }
          wrong: parsed.wrong || {},       // { [qId]: true }
          bookmarks: parsed.bookmarks || {}, // { [qId]: true }
          lastSession: parsed.lastSession || null,
          customPrefs: parsed.customPrefs || null,
          scheduleCollapsed: Boolean(parsed.scheduleCollapsed),
        };
      }
    } catch (_) {}
    return {
      theme: "light",
      preferredMode: "prep",
      solved: {},
      wrong: {},
      bookmarks: {},
      lastSession: null,
      customPrefs: null,
      scheduleCollapsed: false,
    };
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {}
  }

  const store = loadStore();

  // Prune stale IDs from localStorage when question banks are updated
  (() => {
    const validIds = new Set();
    const validSubjIds = new Set();
    for (const s of DATA.subjects) {
      validSubjIds.add(s.id);
      for (const q of s.questions) validIds.add(q.id);
    }
    let changed = false;
    for (const mapName of ["solved", "wrong", "bookmarks"]) {
      const m = store[mapName];
      for (const k of Object.keys(m)) {
        if (!validIds.has(k)) {
          delete m[k];
          changed = true;
        }
      }
    }
    if (store.lastSession && !validSubjIds.has(store.lastSession.subjectId)) {
      store.lastSession = null;
      changed = true;
    }
    if (changed) saveStore();
  })();

  // ---------------- App Runtime State ----------------
  const state = {
    homeMode: store.preferredMode || "prep",
    homeLang: "ALL",
    modalSubjectId: null,
    modalMode: store.preferredMode || "prep",
    modalSection: "ALL",
    modalSlice: "all",
    modalTicketIdx: 0,
    modalCustomFrom: 1,
    modalCustomTo: 100,
    modalCustomCount: 40,
    modalCustomTakeAll: false,
    modalCustomOrder: "random",
    modalCustomOptLimit: 0,
    modalCustomShufOpts: "auto",

    // Active quiz session
    subject: null,
    mode: "prep",
    sectionFilter: "ALL",
    sliceSpec: "all",      // "all" | "random25" | "random40" | "ticket:N:SIZE" | "errors" | "bookmarks"
    searchQuery: "",
    basePool: [],          // Questions before search filter
    questions: [],         // Active visible list in PDD strip
    currentIndex: 0,
    shuffledMap: {},       // { [qId]: string[] } shuffled options per exam session
    responses: {},         // { [qId]: { chosenIdx, chosenText, isCorrect } }
    examFinished: false,
    prepShowAnswer: true,
    timerSeconds: 0,
    timerHandle: null,
  };

  // ---------------- DOM Refs ----------------
  const $ = (id) => document.getElementById(id);

  const elThemeBtn = $("btn-theme");
  const elViewHome = $("view-home");
  const elViewQuiz = $("view-quiz");
  const elTopbarSession = $("topbar-session-info");
  const elTopbarSubject = $("topbar-subject-name");
  const elTopbarModePill = $("topbar-mode-pill");
  const elGlobalErrBtn = $("btn-errors-global");
  const elGlobalErrCount = $("global-errors-count");

  const elHeroStats = $("hero-stats");
  const elQuickBar = $("quick-actions-bar");
  const elHomeSchedule = $("home-schedule-section");
  const elSubjectsGrid = $("subjects-grid");

  const elSecSelect = $("quiz-section-select");
  const elTicketSelect = $("quiz-ticket-select");
  const elBtnOpenRange = $("btn-open-range");
  const elModeSelect = $("quiz-mode-select");
  const elSearchWrap = $("prep-search-wrap");
  const elSearchInput = $("prep-search-input");
  const elSearchCount = $("prep-search-count");

  const elStatCorrect = $("stat-correct");
  const elStatWrong = $("stat-wrong");
  const elStatProgress = $("stat-progress");
  const elStatTimer = $("stat-timer");
  const elBtnFinish = $("btn-finish-exam");
  const elBtnRestart = $("btn-restart-quiz");

  const elNumbersTitle = $("numbers-strip-title");
  const elLegNeutral = $("leg-neutral");
  const elNumGrid = $("question-number-grid");
  const elSummaryBanner = $("exam-summary-banner");

  const elQPosBadge = $("q-pos-badge");
  const elQOrigBadge = $("q-orig-badge");
  const elQSectionBadge = $("q-section-badge");
  const elPrepPeekWrap = $("prep-peek-toggle-wrap");
  const elPrepShowChk = $("prep-show-answer");
  const elBookmarkBtn = $("btn-bookmark");
  const elQText = $("q-text");
  const elQOptions = $("q-options");
  const elQFeedback = $("q-feedback-banner");
  const elQExpBox = $("q-explanation-box");
  const elQAnsChip = $("q-answer-chip");
  const elQExpBody = $("q-explanation-body");
  const elBtnPrev = $("btn-prev");
  const elBtnNext = $("btn-next");
  const elMobilePos = $("mobile-pos-indicator");
  const elBtnMobileFilters = $("btn-mobile-filters");
  const elQuizDropdowns = $("quiz-dropdowns-group");
  const elBtnToggleNumGrid = $("btn-toggle-numgrid");
  const elQuestionCard = $("question-card");

  // Modal refs
  const elModal = $("subject-modal");
  const elModalCode = $("modal-subj-code");
  const elModalTitle = $("modal-subj-title");
  const elModalSub = $("modal-subj-sub");
  const elModalSections = $("modal-section-list");
  const elModalTicketChips = $("modal-ticket-chips");
  const elModalCustomPanel = $("modal-custom-panel");
  const elCustomPoolHint = $("custom-pool-hint");
  const elCustomFrom = $("custom-from");
  const elCustomTo = $("custom-to");
  const elCustomShiftPrev = $("custom-shift-prev");
  const elCustomShiftNext = $("custom-shift-next");
  const elCustomRangePresets = $("custom-range-presets");
  const elCustomCount = $("custom-count");
  const elCustomCountPresets = $("custom-count-presets");
  const elCustomOrderPills = $("custom-order-pills");
  const elCustomOptLimitPills = $("custom-optlimit-pills");
  const elCustomShufOptsPills = $("custom-shufopts-pills");
  const elCustomSummaryLine = $("custom-summary-line");

  // ---------------- Theme ----------------
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const elThemeIcon = $("theme-icon");
    if (elThemeIcon) {
      elThemeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    } else {
      elThemeBtn.textContent = theme === "dark" ? "☀️ Тема" : "🌙 Тема";
    }
    const metaTheme = $("meta-theme-color");
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#020617" : "#0f172a");
    }
  }
  applyTheme(store.theme);

  elThemeBtn.addEventListener("click", () => {
    store.theme = store.theme === "dark" ? "light" : "dark";
    applyTheme(store.theme);
    saveStore();
  });

  // ---------------- Rich Text & Offline LaTeX Math Renderer ----------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function readBalancedGroup(str, startIdx) {
    if (startIdx >= str.length) return null;
    while (startIdx < str.length && str[startIdx] === " ") startIdx++;
    if (startIdx >= str.length) return null;
    if (str[startIdx] !== "{") {
      // Single token or command like \alpha or 2
      if (str[startIdx] === "\\") {
        const m = str.slice(startIdx).match(/^\\[a-zA-Z]+/);
        if (m) return { content: m[0], end: startIdx + m[0].length };
      }
      return { content: str[startIdx], end: startIdx + 1 };
    }
    let depth = 0;
    let i = startIdx;
    for (; i < str.length; i++) {
      if (str[i] === "{") depth++;
      else if (str[i] === "}") {
        depth--;
        if (depth === 0) {
          return { content: str.slice(startIdx + 1, i), end: i + 1 };
        }
      }
    }
    return { content: str.slice(startIdx + 1), end: str.length };
  }

  const SYMBOL_MAP = {
    alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε",
    zeta: "ζ", eta: "η", theta: "θ", vartheta: "ϑ", iota: "ι", kappa: "κ",
    lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", varpi: "ϖ",
    rho: "ρ", sigma: "σ", tau: "τ", upsilon: "υ", phi: "φ", varphi: "φ",
    chi: "χ", psi: "ψ", omega: "ω",
    Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π",
    Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
    le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠",
    approx: "≈", equiv: "≡", sim: "∼", propto: "∝", ll: "≪", gg: "≫",
    cdot: "·", times: "×", div: "÷", pm: "±", mp: "∓", ast: "∗", star: "★",
    circ: "∘", bullet: "•", oplus: "⊕", otimes: "⊗", odot: "⊙",
    to: "→", rightarrow: "→", gets: "←", leftarrow: "←", leftrightarrow: "↔",
    Rightarrow: "⇒", Leftarrow: "⇐", Leftrightarrow: "⇔", iff: "⇔", implies: "⇒",
    leadsto: "⇝", mapsto: "↦",
    in: "∈", notin: "∉", subset: "⊂", subseteq: "⊆", supset: "⊃", supseteq: "⊇",
    cup: "∪", cap: "∩", sqcup: "⊔", setminus: "∖", triangle: "△", emptyset: "∅", varnothing: "∅",
    forall: "∀", exists: "∃", nexists: "∄", land: "∧", wedge: "∧", lor: "∨", vee: "∨",
    neg: "¬", lnot: "¬", top: "⊤", bot: "⊥",
    vdash: "⊢", vDash: "⊨", models: "⊨",
    infty: "∞", partial: "∂", nabla: "∇",
    sum: "∑", prod: "∏", int: "∫", orelse: "∨",
    angle: "∠", perp: "⊥", parallel: "∥", mid: "∣", nmid: "∤",
    dots: "…", ldots: "…", cdots: "⋯", vdots: "⋮", ddots: "⋱",
    aleph: "ℵ", ell: "ℓ", prime: "′", deg: "°",
  };

  const FUNC_NAMES = new Set([
    "sin", "cos", "tan", "tg", "ctg", "cot", "sec", "csc",
    "arcsin", "arccos", "arctan", "arctg", "sinh", "cosh", "tanh",
    "lg", "ln", "log", "exp", "lim", "max", "min", "sup", "inf",
    "det", "deg", "gcd", "mod", "bmod", "pmod", "arg",
  ]);

  const BB_MAP = {
    N: "ℕ", Z: "ℤ", Q: "ℚ", R: "ℝ", C: "ℂ", F: "𝔽", P: "ℙ",
  };
  const CAL_MAP = {
    P: "𝒫", B: "ℬ", C: "𝒞", L: "ℒ", F: "ℱ", H: "ℋ", O: "𝒪",
  };

  function convertLatexInner(tex) {
    let s = tex.trim();

    // Remove \left and \right sizing prefixes cleanly
    s = s.replace(/\\left\s*([()[\]|.]|\\\{|\\\})/g, (_, d) => (d === "." ? "" : d));
    s = s.replace(/\\right\s*([()[\]|.]|\\\{|\\\})/g, (_, d) => (d === "." ? "" : d));
    s = s.replace(/\\(big|Big|bigg|Bigg)[lr]?\s*/g, "");

    const envTokens = [];
    const pushEnv = (html) => {
      const idx = envTokens.length;
      envTokens.push(html);
      return `\u0001ENV${idx}\u0001`;
    };

    // Handle environments: cases, pmatrix, bmatrix, matrix
    s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_, body) => {
      const rows = body.split("\\\\").map((r) => r.trim()).filter(Boolean);
      const htmlRows = rows
        .map((row) => {
          const cols = row.split("&").map((c) => convertLatexInner(c.trim()));
          return `<div>${cols.join(" &nbsp; ")}</div>`;
        })
        .join("");
      return pushEnv(`<span class="math-cases"><span class="math-cases-brace">{</span><span class="math-cases-rows">${htmlRows}</span></span>`);
    });

    s = s.replace(/\\begin\{[pbv]?matrix\}([\s\S]*?)\\end\{[pbv]?matrix\}/g, (_, body) => {
      const rows = body.split("\\\\").map((r) => r.trim()).filter(Boolean);
      const htmlRows = rows
        .map((row) => {
          const cols = row
            .split("&")
            .map((c) => `<td>${convertLatexInner(c.trim())}</td>`)
            .join("");
          return `<tr>${cols}</tr>`;
        })
        .join("");
      return pushEnv(`<span class="math-matrix"><table>${htmlRows}</table></span>`);
    });

    // Recursive scan for commands, subscripts, superscripts
    let out = "";
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === "\\") {
        // Escaped punctuation/spaces
        const next = s[i + 1];
        if (next === "{") { out += "{"; i += 2; continue; }
        if (next === "}") { out += "}"; i += 2; continue; }
        if (next === "|") { out += "‖"; i += 2; continue; }
        if (next === "%") { out += "%"; i += 2; continue; }
        if (next === "&") { out += "&amp;"; i += 2; continue; }
        if (next === "#") { out += "#"; i += 2; continue; }
        if (next === "_") { out += "_"; i += 2; continue; }
        if (next === "\\" ) { out += "<br/>"; i += 2; continue; }
        if (next === "," || next === ";" || next === ":" || next === " ") {
          out += next === "," ? "&#8201;" : "&#8197;";
          i += 2;
          continue;
        }
        if (next === "!") { i += 2; continue; }

        const m = s.slice(i).match(/^\\([a-zA-Z]+)/);
        if (m) {
          const cmd = m[1];
          let pos = i + 1 + cmd.length;

          if (cmd === "frac" || cmd === "dfrac" || cmd === "tfrac") {
            const a = readBalancedGroup(s, pos);
            const b = a ? readBalancedGroup(s, a.end) : null;
            if (a && b) {
              out += `<span class="math-frac"><span class="math-frac-num">${convertLatexInner(a.content)}</span><span class="math-frac-den">${convertLatexInner(b.content)}</span></span>`;
              i = b.end;
              continue;
            }
          }

          if (cmd === "binom" || cmd === "tbinom") {
            const a = readBalancedGroup(s, pos);
            const b = a ? readBalancedGroup(s, a.end) : null;
            if (a && b) {
              out += `<span class="math-matrix"><table><tr><td>${convertLatexInner(a.content)}</td></tr><tr><td>${convertLatexInner(b.content)}</td></tr></table></span>`;
              i = b.end;
              continue;
            }
          }

          if (cmd === "sqrt") {
            let rootIdx = "";
            if (s[pos] === "[") {
              const closeIdx = s.indexOf("]", pos + 1);
              if (closeIdx !== -1) {
                rootIdx = `<span class="math-sqrt-idx">${convertLatexInner(s.slice(pos + 1, closeIdx))}</span>`;
                pos = closeIdx + 1;
              }
            }
            const a = readBalancedGroup(s, pos);
            if (a) {
              out += `<span class="math-sqrt">${rootIdx}<span class="math-sqrt-rad">√</span><span class="math-sqrt-body">${convertLatexInner(a.content)}</span></span>`;
              i = a.end;
              continue;
            }
          }

          if (cmd === "text" || cmd === "mathrm" || cmd === "textbf" || cmd === "mathbf" || cmd === "operatorname") {
            const a = readBalancedGroup(s, pos);
            if (a) {
              if (cmd === "text") {
                out += `<span>${escapeHtml(a.content)}</span>`;
              } else if (cmd === "mathbf") {
                out += `<b>${convertLatexInner(a.content)}</b>`;
              } else {
                out += `<span>${convertLatexInner(a.content)}</span>`;
              }
              i = a.end;
              continue;
            }
          }

          if (cmd === "bar" || cmd === "overline") {
            const a = readBalancedGroup(s, pos);
            if (a) {
              out += `<span class="math-over">${convertLatexInner(a.content)}</span>`;
              i = a.end;
              continue;
            }
          }

          if (cmd === "hat" || cmd === "tilde") {
            const a = readBalancedGroup(s, pos);
            if (a) {
              out += `${convertLatexInner(a.content)}${cmd === "hat" ? "\u0302" : "\u0303"}`;
              i = a.end;
              continue;
            }
          }

          if (cmd === "mathbb") {
            const a = readBalancedGroup(s, pos);
            if (a) {
              const mapped = a.content.trim();
              out += BB_MAP[mapped] || `<b>${escapeHtml(mapped)}</b>`;
              i = a.end;
              continue;
            }
          }

          if (cmd === "mathcal") {
            const a = readBalancedGroup(s, pos);
            if (a) {
              const mapped = a.content.trim();
              out += CAL_MAP[mapped] || `<i>${escapeHtml(mapped)}</i>`;
              i = a.end;
              continue;
            }
          }

          if (SYMBOL_MAP[cmd]) {
            out += SYMBOL_MAP[cmd];
            i = pos;
            continue;
          }

          if (FUNC_NAMES.has(cmd)) {
            out += `<span class="math-fn">${cmd}</span>`;
            i = pos;
            continue;
          }

          if (cmd === "quad") { out += "&emsp;"; i = pos; continue; }
          if (cmd === "qquad") { out += "&emsp;&emsp;"; i = pos; continue; }

          out += escapeHtml(cmd);
          i = pos;
          continue;
        }
        out += "\\";
        i++;
        continue;
      }

      if (ch === "_" || ch === "^") {
        const tag = ch === "_" ? "sub" : "sup";
        const g = readBalancedGroup(s, i + 1);
        if (g) {
          out += `<${tag}>${convertLatexInner(g.content)}</${tag}>`;
          i = g.end;
          continue;
        }
      }

      if (ch === "{") {
        const g = readBalancedGroup(s, i);
        if (g) {
          out += convertLatexInner(g.content);
          i = g.end;
          continue;
        }
      }

      if (ch === "<") { out += "&lt;"; i++; continue; }
      if (ch === ">") { out += "&gt;"; i++; continue; }
      if (ch === "&") { out += "&amp;"; i++; continue; }
      if (ch === "-") { out += "−"; i++; continue; }
      if (ch === "~") { out += "&nbsp;"; i++; continue; }

      if (ch === "\u0001") {
        const tm = s.slice(i).match(/^\u0001ENV(\d+)\u0001/);
        if (tm) {
          out += envTokens[Number(tm[1])] || "";
          i += tm[0].length;
          continue;
        }
      }

      out += ch;
      i++;
    }
    return out;
  }

  function renderRichText(raw) {
    if (!raw) return "";
    let text = String(raw).replace(/\r\n/g, "\n");
    const tokens = [];
    const pushToken = (html) => {
      const idx = tokens.length;
      tokens.push(html);
      return `\u0000TOK${idx}\u0000`;
    };

    // 1. Extract fenced code blocks ```lang\n...\n```
    text = text.replace(/```([a-zA-Z0-9_+#-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const label = lang ? escapeHtml(lang) : "code";
      return pushToken(
        `<div class="code-block-wrap"><div class="code-lang-bar"><span>${label}</span></div><pre><code>${escapeHtml(code.replace(/\n$/, ""))}</code></pre></div>`
      );
    });

    // 2. Extract inline code `...` BEFORE math so C# $"..." is preserved cleanly
    text = text.replace(/`([^`\n]+)`/g, (_, code) => {
      return pushToken(`<code>${escapeHtml(code)}</code>`);
    });

    // 3. Extract display math $$...$$
    text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
      return pushToken(`<div class="math-block">${convertLatexInner(tex)}</div>`);
    });

    // 4. Extract inline math $...$
    text = text.replace(/\$([^\n$]+?)\$/g, (match, tex) => {
      // Guard against accidental standalone currency-like spans if any
      if (/^\s|\s$/.test(tex) && !/[\\^_{}=<>+\-*/]/.test(tex)) return match;
      return pushToken(`<span class="math-inline">${convertLatexInner(tex)}</span>`);
    });

    // 5. Block-level Markdown rendering (tables, lists, headings, paragraphs)
    const lines = text.split("\n");
    const htmlBlocks = [];
    let i = 0;

    const formatInlineMd = (line) => {
      let esc = escapeHtml(line);
      esc = esc.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
      esc = esc.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
      return esc;
    };

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Token-only block (e.g., code block or math block)
      if (/^\u0000TOK\d+\u0000$/.test(trimmed)) {
        htmlBlocks.push(trimmed);
        i++;
        continue;
      }

      // Markdown table: line with |...| followed by separator |---|...|
      if (
        trimmed.startsWith("|") &&
        i + 1 < lines.length &&
        /^\|?[\s:|\-]+\|[\s:|\-]*$/.test(lines[i + 1].trim())
      ) {
        const parseRow = (r) =>
          r
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => formatInlineMd(c.trim()));

        const headers = parseRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          rows.push(parseRow(lines[i]));
          i++;
        }
        const th = headers.map((h) => `<th>${h}</th>`).join("");
        const tb = rows
          .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
          .join("");
        htmlBlocks.push(
          `<div class="rich-table-wrap"><table class="rich-table"><thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table></div>`
        );
        continue;
      }

      // Unordered list
      if (/^[-*•]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
          items.push(`<li>${formatInlineMd(lines[i].trim().replace(/^[-*•]\s+/, ""))}</li>`);
          i++;
        }
        htmlBlocks.push(`<ul>${items.join("")}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\d+[.)]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          items.push(`<li>${formatInlineMd(lines[i].trim().replace(/^\d+[.)]\s+/, ""))}</li>`);
          i++;
        }
        htmlBlocks.push(`<ol>${items.join("")}</ol>`);
        continue;
      }

      // Headings ### / ## / #
      const hMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
      if (hMatch) {
        const level = Math.min(4, hMatch[1].length + 1);
        htmlBlocks.push(`<h${level} style="margin:8px 0 4px">${formatInlineMd(hMatch[2])}</h${level}>`);
        i++;
        continue;
      }

      // Paragraph lines until blank / list / table / code token
      const pLines = [];
      while (i < lines.length) {
        const t = lines[i].trim();
        if (
          !t ||
          /^\u0000TOK\d+\u0000$/.test(t) ||
          /^[-*•]\s+/.test(t) ||
          /^\d+[.)]\s+/.test(t) ||
          /^#{1,4}\s+/.test(t) ||
          (t.startsWith("|") && i + 1 < lines.length && /^\|?[\s:|\-]+\|/.test(lines[i + 1].trim()))
        ) {
          break;
        }
        pLines.push(formatInlineMd(lines[i]));
        i++;
      }
      htmlBlocks.push(`<p>${pLines.join("<br/>")}</p>`);
    }

    let result = htmlBlocks.join("\n");
    // Restore tokens (supports tokens nested inside paragraphs/tables/lists)
    result = result.replace(/\u0000TOK(\d+)\u0000/g, (_, idx) => tokens[Number(idx)] || "");
    return result;
  }

  // ---------------- Shuffle & Option Builder Utilities ----------------
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildOptionsList(q, shuffle, optLimit = 0) {
    const ci = typeof q.correctIndex === "number" ? q.correctIndex : 0;
    let items = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === ci,
      origIdx: idx,
    }));
    if (optLimit > 0 && optLimit < items.length) {
      const correctItem = items.find((it) => it.isCorrect) || items[0];
      const wrongItems = shuffleArray(items.filter((it) => it !== correctItem)).slice(0, optLimit - 1);
      items = [correctItem, ...wrongItems];
      if (!shuffle) {
        items.sort((a, b) => a.origIdx - b.origIdx);
      }
    }
    return shuffle ? shuffleArray(items) : items;
  }

  function getSubjectById(subjId) {
    if (!subjId) return null;
    const found = DATA.subjects.find((x) => x.id === subjId);
    if (found) return found;
    if (state.subject && state.subject.id === subjId) return state.subject;
    return null;
  }

  function parseCustomSlice(sliceSpec, poolLen) {
    const maxLen = Math.max(1, poolLen || 1);
    if (!sliceSpec || !sliceSpec.startsWith("custom:")) {
      const defTo = Math.min(100, maxLen);
      const defTake = Math.min(40, defTo);
      return {
        from: 1,
        to: defTo,
        take: defTake,
        takeAll: false,
        order: "random",
        optLimit: 0,
        shufOpts: "auto",
      };
    }
    const parts = sliceSpec.split(":");
    let from = parseInt(parts[1], 10);
    let to = parseInt(parts[2], 10);
    if (isNaN(from) || from < 1) from = 1;
    if (isNaN(to) || to < 1) to = maxLen;
    if (from > maxLen) from = maxLen;
    if (to > maxLen) to = maxLen;
    if (from > to) [from, to] = [to, from];

    const rangeLen = to - from + 1;
    const rawTake = parts[3] || "all";
    let takeAll = rawTake === "all";
    let take = takeAll ? rangeLen : parseInt(rawTake, 10);
    if (!takeAll && (isNaN(take) || take < 1)) {
      take = rangeLen;
      takeAll = true;
    }
    if (!takeAll && take > rangeLen) {
      take = rangeLen;
    }

    const order = parts[4] === "seq" ? "seq" : "random";
    const optLimit = [2, 3, 4].includes(Number(parts[5])) ? Number(parts[5]) : 0;
    const shufOpts = ["auto", "yes", "no"].includes(parts[6]) ? parts[6] : "auto";

    return { from, to, take, takeAll, order, optLimit, shufOpts };
  }

  function encodeCustomSlice(cfg) {
    const takeToken = cfg.takeAll ? "all" : Math.max(1, Number(cfg.take) || 1);
    return `custom:${cfg.from}:${cfg.to}:${takeToken}:${cfg.order}:${cfg.optLimit}:${cfg.shufOpts}`;
  }

  function formatCustomSliceLabel(sliceSpec, poolLen) {
    const cfg = parseCustomSlice(sliceSpec, poolLen);
    const rangeLen = cfg.to - cfg.from + 1;
    const isAllInRange = cfg.takeAll || cfg.take >= rangeLen;
    let detail = "";
    if (isAllInRange) {
      detail = cfg.order === "random" ? `${rangeLen} вопр. · рандом` : `${rangeLen} вопр.`;
    } else {
      detail = cfg.order === "random" ? `рандом ${cfg.take}` : `первые ${cfg.take}`;
    }
    if (cfg.optLimit > 0) {
      detail += ` · ${cfg.optLimit} вар.`;
    }
    return `Диапазон ${cfg.from}–${cfg.to} (${detail})`;
  }

  function shouldShuffleOptions(mode, sliceSpec, poolLen) {
    if (sliceSpec && sliceSpec.startsWith("custom:")) {
      const cfg = parseCustomSlice(sliceSpec, poolLen);
      if (cfg.shufOpts === "yes") return true;
      if (cfg.shufOpts === "no") return false;
    }
    return mode !== "prep";
  }

  function getOptionLimit(sliceSpec, poolLen) {
    if (sliceSpec && sliceSpec.startsWith("custom:")) {
      return parseCustomSlice(sliceSpec, poolLen).optLimit;
    }
    return 0;
  }

  // ---------------- Global Helpers ----------------
  function getErrorIdsForSubject(subj) {
    return subj.questions.filter((q) => store.wrong[q.id]).map((q) => q.id);
  }

  function getTotalErrorsCount() {
    return Object.keys(store.wrong).filter((k) => store.wrong[k]).length;
  }

  function updateGlobalStatsUI() {
    const errTotal = getTotalErrorsCount();
    elGlobalErrCount.textContent = errTotal;
    elGlobalErrBtn.classList.toggle("hidden", errTotal === 0);
  }

  // ---------------- Exam Schedule Helpers & Rendering ----------------
  function pluralDaysRu(n) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return `${n} дней`;
    if (last === 1) return `${n} день`;
    if (last >= 2 && last <= 4) return `${n} дня`;
    return `${n} дней`;
  }

  function parseLocalDateTime(dateStr, timeStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const [hh, mm] = timeStr.split(":").map(Number);
    return new Date(y, m - 1, d, hh, mm, 0, 0);
  }

  function getScheduleEvaluated(now = new Date()) {
    const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dateCounts = {};
    const dateSeen = {};
    for (const ex of EXAM_SCHEDULE) {
      dateCounts[ex.date] = (dateCounts[ex.date] || 0) + 1;
    }

    const items = EXAM_SCHEDULE.map((ex) => {
      dateSeen[ex.date] = (dateSeen[ex.date] || 0) + 1;
      const [y, m, d] = ex.date.split("-").map(Number);
      const examMid = new Date(y, m - 1, d).getTime();
      const diffDays = Math.round((examMid - todayMid) / 86400000);
      const startDt = parseLocalDateTime(ex.date, ex.timeStart);
      const endDt = parseLocalDateTime(ex.date, ex.timeEnd);
      const nowMs = now.getTime();
      const isPast = nowMs > endDt.getTime();
      const isLive = nowMs >= startDt.getTime() && nowMs <= endDt.getTime();

      return {
        ...ex,
        diffDays,
        isPast,
        isLive,
        sameDayTotal: dateCounts[ex.date] || 1,
        sameDayIndex: dateSeen[ex.date] || 1,
        isNext: false,
      };
    });

    const firstUpcoming = items.find((it) => !it.isPast);
    if (firstUpcoming) {
      firstUpcoming.isNext = true;
    }

    return { items, nextExam: firstUpcoming || null };
  }

  function getExamBadgeMeta(item) {
    if (item.isLive) {
      return { text: "Идёт сейчас!", cls: "sched-status-live" };
    }
    if (item.isPast) {
      return { text: "Сдан", cls: "sched-status-past" };
    }
    if (item.diffDays === 0) {
      return { text: "Сегодня", cls: "sched-status-today" };
    }
    if (item.diffDays === 1) {
      return { text: "Завтра", cls: "sched-status-soon" };
    }
    if (item.isNext) {
      return { text: `Ближайший · через ${pluralDaysRu(item.diffDays)}`, cls: "sched-status-next" };
    }
    if (item.diffDays > 1) {
      return { text: `Через ${pluralDaysRu(item.diffDays)}`, cls: "sched-status-future" };
    }
    return null;
  }

  function renderScheduleRowsHtml(items) {
    return items
      .map((it) => {
        const badge = getExamBadgeMeta(it);
        const fmtIcon = it.formatKind === "test" ? "💻" : it.formatKind === "oral" ? "🗣" : "📋";
        const fmtCls =
          it.formatKind === "test" ? "fmt-test" : it.formatKind === "oral" ? "fmt-oral" : "fmt-other";

        const locHtml = it.room
          ? `<span class="sched-loc ${it.isBuilding4 ? "loc-b4" : "loc-main"}" title="${escapeHtml(it.buildingKz)}">📍 ${escapeHtml(it.buildingRu)}, <b>ауд. ${escapeHtml(it.room)}</b></span>`
          : `<span class="sched-loc loc-none">📍 Кабинет не указан</span>`;

        const sameDayHtml =
          it.sameDayTotal > 1
            ? `<span class="sched-sameday" title="В этот день два экзамена">${it.sameDayIndex}-й из ${it.sameDayTotal} за день</span>`
            : "";

        const actionHtml = it.subjectId
          ? `<button type="button" class="btn btn-outline btn-xs sched-go-btn js-sched-prep" data-sid="${escapeHtml(it.subjectId)}">Готовиться →</button>`
          : "";

        const rowStateCls = it.isPast
          ? "is-past"
          : it.isLive || it.diffDays === 0
          ? "is-today"
          : it.isNext
          ? "is-next"
          : "";

        return `
          <div class="sched-row ${rowStateCls}">
            <div class="sched-when">
              <div class="sched-date-line">
                <strong class="sched-date">${escapeHtml(it.dateLabel)}</strong>
                <span class="sched-day">${escapeHtml(it.dayShort)} · ${escapeHtml(it.dayKz)}</span>
              </div>
              <div class="sched-time">🕘 ${escapeHtml(it.timeStart)} – ${escapeHtml(it.timeEnd)}</div>
              <div class="sched-when-tags">
                ${badge ? `<span class="sched-status ${badge.cls}">${escapeHtml(badge.text)}</span>` : ""}
                ${sameDayHtml}
              </div>
            </div>

            <div class="sched-subject">
              <div class="sched-subj-main">${escapeHtml(it.titleMain)}</div>
              <div class="sched-subj-sub">${escapeHtml(it.titleSub)}</div>
              <div class="sched-teacher">👤 ${escapeHtml(it.teacher)}</div>
            </div>

            <div class="sched-meta">
              <div class="sched-badges">
                ${locHtml}
                <span class="sched-fmt ${fmtCls}">${fmtIcon} ${escapeHtml(it.formatRu)}</span>
              </div>
              ${actionHtml}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function bindSchedulePrepButtons(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll(".js-sched-prep").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.sid;
        closeScheduleModal();
        openSubjectModal(sid);
      });
    });
  }

  function buildNextExamBannerText(nextExam) {
    if (!nextExam) {
      return "Все экзамены сессии завершены!";
    }
    const whenWord = nextExam.isLive
      ? "Идёт сейчас"
      : nextExam.diffDays === 0
      ? `Сегодня в ${nextExam.timeStart}`
      : nextExam.diffDays === 1
      ? `Завтра (${nextExam.dateShort}) в ${nextExam.timeStart}`
      : `${nextExam.dateShort} (${nextExam.dayShort}) в ${nextExam.timeStart}`;
    const whereWord = nextExam.room ? ` · ${nextExam.buildingRu}, ауд. ${nextExam.room}` : "";
    return `Ближайший: <b>${escapeHtml(whenWord)}</b> — ${escapeHtml(nextExam.titleMain)}${escapeHtml(whereWord)}`;
  }

  function renderHomeSchedule() {
    if (!elHomeSchedule) return;
    const { items, nextExam } = getScheduleEvaluated();
    const collapsed = Boolean(store.scheduleCollapsed);

    elHomeSchedule.innerHTML = `
      <div class="sched-head">
        <div class="sched-head-left">
          <div class="sched-title-wrap">
            <h2>📅 Расписание экзаменов</h2>
            <span class="sched-period-chip">14 – 25 декабря · 8 экз.</span>
          </div>
          <p class="sched-next-line">${buildNextExamBannerText(nextExam)}</p>
        </div>
        <div class="sched-head-right">
          <div class="sched-legend-pills">
            <span class="sched-mini-pill">💻 5 тестов · Главный корпус</span>
            <span class="sched-mini-pill is-b4">🗣 2 устных · Корпус №4 (Г)</span>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btn-toggle-home-sched">
            ${collapsed ? "Показать расписание (8) ▾" : "Свернуть ▴"}
          </button>
        </div>
      </div>
      ${
        collapsed
          ? ""
          : `<div class="sched-list">${renderScheduleRowsHtml(items)}</div>`
      }
    `;

    const toggleBtn = $("btn-toggle-home-sched");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        store.scheduleCollapsed = !store.scheduleCollapsed;
        saveStore();
        renderHomeSchedule();
      });
    }
    bindSchedulePrepButtons(elHomeSchedule);
  }

  // ---------------- Home Rendering ----------------
  function renderHome() {
    updateGlobalStatsUI();

    const brandSub = $("brand-subtitle");
    if (brandSub) {
      brandSub.textContent = `${DATA.meta.totalQuestions} вопросов · ${DATA.subjects.length} предметов`;
    }
    const allLangBtn = document.querySelector('#home-lang-filter [data-lang="ALL"]');
    if (allLangBtn) {
      allLangBtn.textContent = `Все (${DATA.subjects.length})`;
    }

    const solvedTotal = Object.keys(store.solved).length;
    const errTotal = getTotalErrorsCount();
    const bmTotal = Object.keys(store.bookmarks).length;

    elHeroStats.innerHTML = `
      <span class="stat-chip">Всего предметов: <b>${DATA.subjects.length}</b></span>
      <span class="stat-chip">Всего вопросов: <b>${DATA.meta.totalQuestions}</b></span>
      <span class="stat-chip">Пройдено верно: <b>${solvedTotal}</b></span>
      <span class="stat-chip">Ошибок к повторению: <b>${errTotal}</b></span>
      <span class="stat-chip">В сложных: <b>${bmTotal}</b></span>
    `;

    // Sync mode cards
    document.querySelectorAll("#home-mode-cards .mode-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.mode === state.homeMode);
    });

    // Quick Actions Bar
    const quickItems = [];
    if (errTotal > 0) {
      quickItems.push(
        `<button type="button" class="btn btn-outline btn-sm" id="quick-all-errors">⚠ Работа над ошибками (${errTotal})</button>`
      );
    }
    if (bmTotal > 0) {
      quickItems.push(
        `<button type="button" class="btn btn-outline btn-sm" id="quick-all-bookmarks">★ Сложные вопросы (${bmTotal})</button>`
      );
    }
    if (store.lastSession) {
      const lastSubj = DATA.subjects.find((s) => s.id === store.lastSession.subjectId);
      if (lastSubj) {
        quickItems.unshift(
          `<span style="font-size:13.5px;color:var(--text-muted)">Последний предмет: <b>${escapeHtml(lastSubj.title)}</b></span>`
        );
        quickItems.push(
          `<button type="button" class="btn btn-primary btn-sm" id="quick-resume-last">Продолжить →</button>`
        );
      }
    }

    if (quickItems.length > 0) {
      elQuickBar.classList.remove("hidden");
      elQuickBar.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;width:100%;justify-content:space-between">${quickItems.join("")}</div>`;
      const btnErr = $("quick-all-errors");
      if (btnErr) btnErr.addEventListener("click", () => startCrossSubjectCollection("errors"));
      const btnBm = $("quick-all-bookmarks");
      if (btnBm) btnBm.addEventListener("click", () => startCrossSubjectCollection("bookmarks"));
      const btnRes = $("quick-resume-last");
      if (btnRes) {
        btnRes.addEventListener("click", () => {
          const s = DATA.subjects.find((x) => x.id === store.lastSession.subjectId);
          if (s) {
            startQuizSession({
              subject: s,
              mode: state.homeMode,
              sectionFilter: store.lastSession.sectionFilter || "ALL",
              sliceSpec: store.lastSession.sliceSpec || "all",
            });
          }
        });
      }
    } else {
      elQuickBar.classList.add("hidden");
    }

    // Exam Schedule Section on Home
    renderHomeSchedule();

    // Subject cards filtered by language
    const nowForCards = new Date();
    const todayMidCards = new Date(nowForCards.getFullYear(), nowForCards.getMonth(), nowForCards.getDate()).getTime();
    const filtered = DATA.subjects.filter((s) => {
      if (state.homeLang === "ALL") return true;
      return s.language.includes(state.homeLang);
    });

    elSubjectsGrid.innerHTML = filtered
      .map((s) => {
        const totalQ = s.questions.length;
        const solvedQ = s.questions.filter((q) => store.solved[q.id]).length;
        const errQ = s.questions.filter((q) => store.wrong[q.id]).length;
        const pct = totalQ ? Math.round((solvedQ / totalQ) * 100) : 0;
        const kindLabel =
          s.kind === "test"
            ? "Тест · вариант А = верный"
            : s.kind === "oral" || s.kind === "authored"
            ? "Устная сессия · ответы на KZ"
            : "Смешанный формат";

        const examInfo = EXAM_BY_SUBJECT.get(s.id);
        let examChipHtml = "";
        if (examInfo) {
          const [ey, em, ed] = examInfo.date.split("-").map(Number);
          const diffD = Math.round((new Date(ey, em - 1, ed).getTime() - todayMidCards) / 86400000);
          const endDt = parseLocalDateTime(examInfo.date, examInfo.timeEnd);
          const isPast = nowForCards.getTime() > endDt.getTime();
          const isUrgent = !isPast && (diffD === 0 || diffD === 1);
          const wherePart = examInfo.room
            ? `${examInfo.buildingRu}, ауд. ${examInfo.room}`
            : "Кабинет не указан";
          const dayTag = !isPast && diffD === 0 ? "Сегодня! · " : !isPast && diffD === 1 ? "Завтра · " : "";
          examChipHtml = `
            <div class="subj-exam-bar ${isPast ? "is-past" : ""} ${isUrgent ? "is-urgent" : ""}" title="Экзаменатор: ${escapeHtml(examInfo.teacher)}">
              <span>📅 <b>${escapeHtml(dayTag)}${escapeHtml(examInfo.dateShort)} (${escapeHtml(examInfo.dayShort)})</b> · ${escapeHtml(examInfo.timeStart)}</span>
              <span class="subj-exam-loc ${examInfo.isBuilding4 ? "is-b4" : ""}">${escapeHtml(wherePart)}</span>
            </div>
          `;
        }

        return `
          <div class="subject-card" data-sid="${s.id}">
            <div class="subj-top">
              <span class="subj-code">${escapeHtml(s.code)} · ${totalQ} вопр.</span>
              <span class="subj-lang">${escapeHtml(s.language)}</span>
            </div>
            <h3>${escapeHtml(s.title)}</h3>
            <p class="subj-sub">${escapeHtml(s.subtitle)} · <span style="color:var(--text-dim)">${kindLabel}</span></p>
            ${examChipHtml}
            <div class="subj-progress-wrap">
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div class="subj-meta">
                <span>Изучено: <b>${solvedQ}</b> / ${totalQ} (${pct}%)</span>
                <span>${errQ > 0 ? `Ошибки: <b style="color:var(--red)">${errQ}</b>` : `${s.sections.length} разд.`}</span>
              </div>
            </div>
            <div class="subj-actions">
              <button type="button" class="btn btn-primary btn-sm js-open-subj" data-sid="${s.id}">
                Выбрать билет / Начать
              </button>
              <button type="button" class="btn btn-outline btn-sm btn-icon-only js-open-range" data-sid="${s.id}" title="Настроить диапазон вопросов и рандом (например, 1–100 → рандом 40)">
                ⚙️ Диапазон
              </button>
              <button type="button" class="btn btn-outline btn-sm btn-icon-only js-quick-rand" data-sid="${s.id}" title="Быстрый билет 25 случайных вопросов">
                Билет 25
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    document.querySelectorAll(".js-open-subj").forEach((btn) => {
      btn.addEventListener("click", () => openSubjectModal(btn.dataset.sid));
    });
    document.querySelectorAll(".js-open-range").forEach((btn) => {
      btn.addEventListener("click", () => openSubjectModal(btn.dataset.sid, { initialSlice: "custom" }));
    });
    document.querySelectorAll(".js-quick-rand").forEach((btn) => {
      btn.addEventListener("click", () => {
        const subj = DATA.subjects.find((x) => x.id === btn.dataset.sid);
        if (subj) {
          startQuizSession({
            subject: subj,
            mode: state.homeMode,
            sectionFilter: "ALL",
            sliceSpec: "random25",
          });
        }
      });
    });
  }

  // Home Event Listeners
  document.querySelectorAll("#home-mode-cards .mode-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.homeMode = card.dataset.mode;
      store.preferredMode = state.homeMode;
      saveStore();
      renderHome();
    });
  });

  document.querySelectorAll("#home-lang-filter .pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      state.homeLang = pill.dataset.lang;
      document.querySelectorAll("#home-lang-filter .pill").forEach((p) => p.classList.toggle("active", p === pill));
      renderHome();
    });
  });

  // ---------------- Subject Modal ----------------
  function getModalPool() {
    const s = getSubjectById(state.modalSubjectId);
    if (!s) return [];
    if (state.modalSection === "ALL") return s.questions;
    return s.questions.filter((q) => q.section === state.modalSection);
  }

  function getNormalizedModalCustom(poolLen) {
    const maxLen = Math.max(1, poolLen || 1);
    let from = parseInt(state.modalCustomFrom, 10);
    let to = parseInt(state.modalCustomTo, 10);
    if (isNaN(from) || from < 1) from = 1;
    if (isNaN(to) || to < 1) to = maxLen;
    if (from > maxLen) from = maxLen;
    if (to > maxLen) to = maxLen;
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    const rangeLen = hi - lo + 1;

    let takeAll = Boolean(state.modalCustomTakeAll);
    let take = parseInt(state.modalCustomCount, 10);
    if (takeAll || isNaN(take) || take < 1) {
      if (isNaN(take) || take < 1) take = rangeLen;
    }
    const effectiveTake = takeAll ? rangeLen : Math.min(take, rangeLen);

    return {
      from: lo,
      to: hi,
      rangeLen,
      take: effectiveTake,
      takeAll: takeAll || effectiveTake >= rangeLen,
      order: state.modalCustomOrder === "seq" ? "seq" : "random",
      optLimit: [2, 3, 4].includes(Number(state.modalCustomOptLimit)) ? Number(state.modalCustomOptLimit) : 0,
      shufOpts: ["auto", "yes", "no"].includes(state.modalCustomShufOpts) ? state.modalCustomShufOpts : "auto",
    };
  }

  function buildRangePresetDefs(poolLen) {
    const defs = [{ label: `Все (1–${poolLen})`, from: 1, to: poolLen }];
    const candidates = [
      [1, 50],
      [51, 100],
      [1, 100],
      [101, 200],
      [201, 300],
    ];
    const seen = new Set([`1-${poolLen}`]);
    for (const [a, b] of candidates) {
      if (a > poolLen) continue;
      const hi = Math.min(b, poolLen);
      if (hi - a < 9) continue;
      const key = `${a}-${hi}`;
      if (seen.has(key)) continue;
      seen.add(key);
      defs.push({ label: `${a}–${hi}`, from: a, to: hi });
    }
    return defs;
  }

  function updateCustomPanelUI(syncInputs = false) {
    const pool = getModalPool();
    const poolLen = Math.max(1, pool.length);
    const cfg = getNormalizedModalCustom(poolLen);

    elCustomPoolHint.textContent = `В выбранном списке: 1–${pool.length} вопр.`;
    elCustomFrom.max = String(poolLen);
    elCustomTo.max = String(poolLen);
    elCustomCount.max = String(cfg.rangeLen);

    if (syncInputs) {
      elCustomFrom.value = String(cfg.from);
      elCustomTo.value = String(cfg.to);
      elCustomCount.value = String(cfg.take);
    }

    elCustomShiftPrev.disabled = cfg.from <= 1;
    elCustomShiftNext.disabled = cfg.to >= poolLen;

    // Range presets
    const rangeDefs = buildRangePresetDefs(poolLen);
    elCustomRangePresets.innerHTML = rangeDefs
      .map((d) => {
        const isAct = cfg.from === d.from && cfg.to === d.to;
        return `<button type="button" class="pill ${isAct ? "active" : ""}" data-from="${d.from}" data-to="${d.to}">${d.label}</button>`;
      })
      .join("");

    elCustomRangePresets.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.modalCustomFrom = Number(btn.dataset.from);
        state.modalCustomTo = Number(btn.dataset.to);
        const newRangeLen = state.modalCustomTo - state.modalCustomFrom + 1;
        if (state.modalCustomTakeAll) {
          state.modalCustomCount = newRangeLen;
        } else if (state.modalCustomCount > newRangeLen) {
          state.modalCustomCount = newRangeLen;
        }
        updateCustomPanelUI(true);
      });
    });

    // Count presets
    const countNums = [10, 15, 20, 25, 40, 50, 100].filter((n) => n < cfg.rangeLen);
    const countChipsHtml = [
      `<button type="button" class="pill ${cfg.takeAll ? "active" : ""}" data-take="all">Все (${cfg.rangeLen})</button>`,
      ...countNums.map((n) => {
        const isAct = !cfg.takeAll && cfg.take === n;
        return `<button type="button" class="pill ${isAct ? "active" : ""}" data-take="${n}">${n}</button>`;
      }),
    ].join("");
    elCustomCountPresets.innerHTML = countChipsHtml;

    elCustomCountPresets.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const raw = btn.dataset.take;
        if (raw === "all") {
          state.modalCustomTakeAll = true;
          state.modalCustomCount = cfg.rangeLen;
        } else {
          state.modalCustomTakeAll = false;
          state.modalCustomCount = Number(raw);
        }
        updateCustomPanelUI(true);
      });
    });

    // Order, option limit, option shuffle pills
    elCustomOrderPills.querySelectorAll(".pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.order === cfg.order);
    });
    elCustomOptLimitPills.querySelectorAll(".pill").forEach((p) => {
      p.classList.toggle("active", Number(p.dataset.optlimit) === cfg.optLimit);
    });
    elCustomShufOptsPills.querySelectorAll(".pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.shuf === cfg.shufOpts);
    });

    // Live summary preview
    if (pool.length === 0) {
      elCustomSummaryLine.textContent = "Нет доступных вопросов в выбранном разделе.";
    } else {
      const firstQ = pool[cfg.from - 1];
      const lastQ = pool[cfg.to - 1];
      const docSpan =
        firstQ && lastQ
          ? ` (в документе №${escapeHtml(firstQ.origNumber)}–№${escapeHtml(lastQ.origNumber)})`
          : "";
      const orderDesc =
        cfg.order === "random"
          ? cfg.take < cfg.rangeLen
            ? `случайная выборка ${cfg.take} из ${cfg.rangeLen}`
            : `все ${cfg.rangeLen} в случайном порядке`
          : cfg.take < cfg.rangeLen
          ? `первые ${cfg.take} подряд`
          : `все ${cfg.rangeLen} по порядку`;
      const optDesc = cfg.optLimit > 0 ? `${cfg.optLimit} варианта ответа` : "все варианты ответа";
      elCustomSummaryLine.innerHTML = `К запуску: диапазон <b>${cfg.from}–${cfg.to}</b>${docSpan} → <b>${cfg.take} вопр.</b> (${orderDesc}, ${optDesc}).`;
    }
  }

  function renderModal() {
    const s = getSubjectById(state.modalSubjectId);
    if (!s) return;

    elModalCode.textContent = `${s.code} · ${s.language}`;
    elModalTitle.textContent = s.title;
    elModalSub.textContent = `${s.sourceFile} · Всего ${s.questions.length} вопросов`;

    document.querySelectorAll("#modal-mode-pills .pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.mode === state.modalMode);
    });

    const secHtml = [
      `<label class="sec-radio ${state.modalSection === "ALL" ? "active" : ""}" data-sec="ALL">
        <span>Все разделы предмета</span>
        <b>${s.questions.length}</b>
      </label>`,
      ...s.sections.map((sec) => {
        const cnt = s.questions.filter((q) => q.section === sec).length;
        return `<label class="sec-radio ${state.modalSection === sec ? "active" : ""}" data-sec="${escapeHtml(sec)}">
          <span>${escapeHtml(sec)}</span>
          <b>${cnt}</b>
        </label>`;
      }),
    ].join("");
    elModalSections.innerHTML = secHtml;

    elModalSections.querySelectorAll(".sec-radio").forEach((el) => {
      el.addEventListener("click", () => {
        state.modalSection = el.dataset.sec;
        state.modalTicketIdx = 0;
        const nextPool = getModalPool();
        const maxL = Math.max(1, nextPool.length);
        if (state.modalCustomFrom > maxL || state.modalCustomTo > maxL) {
          state.modalCustomFrom = 1;
          state.modalCustomTo = Math.min(100, maxL);
        }
        const span = state.modalCustomTo - state.modalCustomFrom + 1;
        if (state.modalCustomTakeAll) {
          state.modalCustomCount = span;
        } else if (state.modalCustomCount > span) {
          state.modalCustomCount = span;
        }
        renderModal();
      });
    });

    const pool = getModalPool();
    const errCnt = pool.filter((q) => store.wrong[q.id]).length;

    document.querySelectorAll("#modal-slice-pills .pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.slice === state.modalSlice);
      if (p.dataset.slice === "errors") {
        p.textContent = `Только мои ошибки (${errCnt})`;
        p.disabled = errCnt === 0;
      }
    });

    if (state.modalSlice === "ticket25") {
      const size = 25;
      const numTickets = Math.max(1, Math.ceil(pool.length / size));
      const chips = [];
      for (let t = 0; t < numTickets; t++) {
        const start = t * size + 1;
        const end = Math.min(pool.length, (t + 1) * size);
        chips.push(
          `<button type="button" class="pill ${state.modalTicketIdx === t ? "active" : ""}" data-t="${t}">Билет ${t + 1} (${start}–${end})</button>`
        );
      }
      elModalTicketChips.innerHTML = chips.join("");
      elModalTicketChips.classList.remove("hidden");
      elModalTicketChips.querySelectorAll(".pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.modalTicketIdx = Number(btn.dataset.t);
          renderModal();
        });
      });
    } else {
      elModalTicketChips.classList.add("hidden");
    }

    if (state.modalSlice === "custom") {
      elModalCustomPanel.classList.remove("hidden");
      updateCustomPanelUI(true);
    } else {
      elModalCustomPanel.classList.add("hidden");
    }
  }

  function applyCustomConfigToModalState(cfg) {
    state.modalCustomFrom = cfg.from;
    state.modalCustomTo = cfg.to;
    state.modalCustomCount = cfg.take;
    state.modalCustomTakeAll = cfg.takeAll;
    state.modalCustomOrder = cfg.order;
    state.modalCustomOptLimit = cfg.optLimit;
    state.modalCustomShufOpts = cfg.shufOpts;
  }

  function openSubjectModal(subjId, opts = {}) {
    const s = getSubjectById(subjId);
    if (!s) return;

    state.modalSubjectId = subjId;
    state.modalTicketIdx = 0;

    if (opts.fromCurrentQuiz && state.subject && state.subject.id === subjId) {
      state.modalMode = state.mode;
      state.modalSection = state.sectionFilter;
    } else {
      state.modalMode = state.homeMode;
      state.modalSection = "ALL";
    }

    const poolLen = Math.max(1, getModalPool().length);

    if (opts.fromCurrentQuiz && state.sliceSpec && state.sliceSpec.startsWith("custom:")) {
      state.modalSlice = "custom";
      applyCustomConfigToModalState(parseCustomSlice(state.sliceSpec, poolLen));
    } else {
      state.modalSlice = opts.initialSlice || "all";
      const savedSpec = store.customPrefs ? encodeCustomSlice(store.customPrefs) : null;
      applyCustomConfigToModalState(parseCustomSlice(savedSpec, poolLen));
    }

    renderModal();
    elModal.classList.remove("hidden");
  }

  function closeSubjectModal() {
    elModal.classList.add("hidden");
  }

  $("modal-close").addEventListener("click", closeSubjectModal);
  $("modal-cancel").addEventListener("click", closeSubjectModal);
  elModal.addEventListener("click", (e) => {
    if (e.target === elModal) closeSubjectModal();
  });

  // Custom panel interactive listeners
  elCustomFrom.addEventListener("input", () => {
    const v = parseInt(elCustomFrom.value, 10);
    if (!isNaN(v)) {
      state.modalCustomFrom = v;
      if (state.modalCustomTakeAll) {
        const poolLen = Math.max(1, getModalPool().length);
        const cfg = getNormalizedModalCustom(poolLen);
        state.modalCustomCount = cfg.rangeLen;
        elCustomCount.value = String(cfg.rangeLen);
      }
      updateCustomPanelUI(false);
    }
  });

  elCustomTo.addEventListener("input", () => {
    const v = parseInt(elCustomTo.value, 10);
    if (!isNaN(v)) {
      state.modalCustomTo = v;
      if (state.modalCustomTakeAll) {
        const poolLen = Math.max(1, getModalPool().length);
        const cfg = getNormalizedModalCustom(poolLen);
        state.modalCustomCount = cfg.rangeLen;
        elCustomCount.value = String(cfg.rangeLen);
      }
      updateCustomPanelUI(false);
    }
  });

  elCustomCount.addEventListener("input", () => {
    const v = parseInt(elCustomCount.value, 10);
    if (!isNaN(v) && v >= 1) {
      const poolLen = Math.max(1, getModalPool().length);
      const lo = Math.max(1, Math.min(state.modalCustomFrom, state.modalCustomTo, poolLen));
      const hi = Math.min(poolLen, Math.max(state.modalCustomFrom, state.modalCustomTo, 1));
      const rangeLen = hi - lo + 1;
      state.modalCustomCount = v;
      state.modalCustomTakeAll = v >= rangeLen;
      updateCustomPanelUI(false);
    }
  });

  elCustomShiftPrev.addEventListener("click", () => {
    const poolLen = Math.max(1, getModalPool().length);
    const cfg = getNormalizedModalCustom(poolLen);
    if (cfg.from <= 1) return;
    const span = cfg.rangeLen;
    const newFrom = Math.max(1, cfg.from - span);
    const newTo = Math.min(poolLen, newFrom + span - 1);
    state.modalCustomFrom = newFrom;
    state.modalCustomTo = newTo;
    if (state.modalCustomTakeAll) state.modalCustomCount = newTo - newFrom + 1;
    updateCustomPanelUI(true);
  });

  elCustomShiftNext.addEventListener("click", () => {
    const poolLen = Math.max(1, getModalPool().length);
    const cfg = getNormalizedModalCustom(poolLen);
    if (cfg.to >= poolLen) return;
    const span = cfg.rangeLen;
    const newFrom = cfg.to + 1;
    const newTo = Math.min(poolLen, newFrom + span - 1);
    state.modalCustomFrom = newFrom;
    state.modalCustomTo = newTo;
    const newSpan = newTo - newFrom + 1;
    if (state.modalCustomTakeAll) state.modalCustomCount = newSpan;
    else if (state.modalCustomCount > newSpan) state.modalCustomCount = newSpan;
    updateCustomPanelUI(true);
  });

  elCustomOrderPills.querySelectorAll(".pill").forEach((p) => {
    p.addEventListener("click", () => {
      state.modalCustomOrder = p.dataset.order;
      updateCustomPanelUI(false);
    });
  });

  elCustomOptLimitPills.querySelectorAll(".pill").forEach((p) => {
    p.addEventListener("click", () => {
      state.modalCustomOptLimit = Number(p.dataset.optlimit);
      updateCustomPanelUI(false);
    });
  });

  elCustomShufOptsPills.querySelectorAll(".pill").forEach((p) => {
    p.addEventListener("click", () => {
      state.modalCustomShufOpts = p.dataset.shuf;
      updateCustomPanelUI(false);
    });
  });

  document.querySelectorAll("#modal-mode-pills .pill").forEach((p) => {
    p.addEventListener("click", () => {
      state.modalMode = p.dataset.mode;
      state.homeMode = state.modalMode;
      store.preferredMode = state.homeMode;
      saveStore();
      renderModal();
    });
  });

  document.querySelectorAll("#modal-slice-pills .pill").forEach((p) => {
    p.addEventListener("click", () => {
      state.modalSlice = p.dataset.slice;
      state.modalTicketIdx = 0;
      renderModal();
    });
  });

  $("modal-start").addEventListener("click", () => {
    const s = getSubjectById(state.modalSubjectId);
    if (!s) return;
    let sliceSpec = state.modalSlice;
    if (state.modalSlice === "ticket25") {
      sliceSpec = `ticket:${state.modalTicketIdx}:25`;
    } else if (state.modalSlice === "custom") {
      const poolLen = Math.max(1, getModalPool().length);
      const cfg = getNormalizedModalCustom(poolLen);
      sliceSpec = encodeCustomSlice(cfg);
      store.customPrefs = {
        from: cfg.from,
        to: cfg.to,
        take: cfg.take,
        takeAll: cfg.takeAll,
        order: cfg.order,
        optLimit: cfg.optLimit,
        shufOpts: cfg.shufOpts,
      };
      saveStore();
    }
    closeSubjectModal();
    startQuizSession({
      subject: s,
      mode: state.modalMode,
      sectionFilter: state.modalSection,
      sliceSpec,
    });
  });

  // ---------------- Virtual Cross-Subject Collection (Errors / Bookmarks) ----------------
  function startCrossSubjectCollection(kind) {
    const map = kind === "errors" ? store.wrong : store.bookmarks;
    const collected = [];
    for (const s of DATA.subjects) {
      for (const q of s.questions) {
        if (map[q.id]) collected.push(q);
      }
    }
    if (collected.length === 0) return;

    const virtualSubj = {
      id: `__${kind}__`,
      code: kind === "errors" ? "Ошибки" : "Избранное",
      title: kind === "errors" ? "Работа над ошибками (все предметы)" : "Сложные вопросы (все предметы)",
      subtitle: `${collected.length} вопросов`,
      language: "ALL",
      kind: "mixed",
      sourceFile: "Персональная подборка",
      sections: [...new Set(collected.map((q) => q.section))],
      questions: collected,
    };

    startQuizSession({
      subject: virtualSubj,
      mode: state.homeMode === "exam2" ? "exam1" : state.homeMode,
      sectionFilter: "ALL",
      sliceSpec: "all",
    });
  }

  elGlobalErrBtn.addEventListener("click", () => startCrossSubjectCollection("errors"));

  // ---------------- Start Quiz Session ----------------
  function stopTimer() {
    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function startTimer() {
    stopTimer();
    state.timerSeconds = 0;
    elStatTimer.textContent = "00:00";
    state.timerHandle = setInterval(() => {
      if (state.mode !== "prep" && !state.examFinished) {
        state.timerSeconds++;
        elStatTimer.textContent = formatTime(state.timerSeconds);
      } else if (state.mode === "prep") {
        state.timerSeconds++;
        elStatTimer.textContent = formatTime(state.timerSeconds);
      }
    }, 1000);
  }

  function applySlice(pool, sliceSpec) {
    if (sliceSpec === "random25") {
      return shuffleArray(pool).slice(0, Math.min(25, pool.length));
    }
    if (sliceSpec === "random40") {
      return shuffleArray(pool).slice(0, Math.min(40, pool.length));
    }
    if (sliceSpec === "errors") {
      const errs = pool.filter((q) => store.wrong[q.id]);
      return errs.length ? errs : pool;
    }
    if (sliceSpec.startsWith("ticket:")) {
      const [, idxStr, sizeStr] = sliceSpec.split(":");
      const idx = Number(idxStr) || 0;
      const size = Number(sizeStr) || 25;
      return pool.slice(idx * size, (idx + 1) * size);
    }
    if (sliceSpec.startsWith("custom:")) {
      const cfg = parseCustomSlice(sliceSpec, pool.length);
      let sub = pool.slice(cfg.from - 1, cfg.to);
      if (cfg.order === "random") {
        sub = shuffleArray(sub);
      }
      const limit = cfg.takeAll ? sub.length : Math.min(cfg.take, sub.length);
      return sub.slice(0, limit);
    }
    return pool.slice();
  }

  function populateQuizDropdowns() {
    const s = state.subject;
    elSecSelect.innerHTML = [
      `<option value="ALL">Все разделы (${s.questions.length})</option>`,
      ...s.sections.map((sec) => {
        const cnt = s.questions.filter((q) => q.section === sec).length;
        return `<option value="${escapeHtml(sec)}">${escapeHtml(sec)} (${cnt})</option>`;
      }),
    ].join("");
    elSecSelect.value = state.sectionFilter;

    const secPool =
      state.sectionFilter === "ALL"
        ? s.questions
        : s.questions.filter((q) => q.section === state.sectionFilter);
    const numTickets = Math.max(1, Math.ceil(secPool.length / 25));
    const ticketOpts = [];
    if (state.sliceSpec && state.sliceSpec.startsWith("custom:")) {
      ticketOpts.push(
        `<option value="${escapeHtml(state.sliceSpec)}">⚙️ ${escapeHtml(formatCustomSliceLabel(state.sliceSpec, secPool.length))}</option>`
      );
    }
    ticketOpts.push(
      `<option value="all">Весь список (${secPool.length})</option>`,
      `<option value="random25">Случайный билет (25)</option>`,
      `<option value="random40">Случайный экзамен (40)</option>`
    );
    if (secPool.length > 25) {
      for (let t = 0; t < numTickets; t++) {
        const st = t * 25 + 1;
        const en = Math.min(secPool.length, (t + 1) * 25);
        ticketOpts.push(`<option value="ticket:${t}:25">Билет ${t + 1} (${st}–${en})</option>`);
      }
    }
    const errCnt = secPool.filter((q) => store.wrong[q.id]).length;
    if (errCnt > 0) {
      ticketOpts.push(`<option value="errors">Мои ошибки (${errCnt})</option>`);
    }
    ticketOpts.push(`<option value="__open_custom__">⚙️ Настроить свой диапазон...</option>`);
    elTicketSelect.innerHTML = ticketOpts.join("");
    // If current sliceSpec isn't in select, fallback safely
    const validVals = new Set(Array.from(elTicketSelect.options).map((o) => o.value));
    elTicketSelect.value = validVals.has(state.sliceSpec) ? state.sliceSpec : "all";
    elModeSelect.value = state.mode;
  }

  function startQuizSession({ subject, mode, sectionFilter, sliceSpec }) {
    state.subject = subject;
    state.mode = mode;
    state.sectionFilter = sectionFilter || "ALL";
    state.sliceSpec = sliceSpec || "all";
    state.searchQuery = "";
    elSearchInput.value = "";
    state.responses = {};
    state.examFinished = false;
    state.currentIndex = 0;
    state.prepShowAnswer = true;
    elPrepShowChk.checked = true;

    if (!subject.id.startsWith("__")) {
      store.lastSession = {
        subjectId: subject.id,
        sectionFilter: state.sectionFilter,
        sliceSpec: state.sliceSpec,
      };
      saveStore();
    }

    const secPool =
      state.sectionFilter === "ALL"
        ? subject.questions
        : subject.questions.filter((q) => q.section === state.sectionFilter);
    state.basePool = applySlice(secPool, state.sliceSpec);
    state.questions = state.basePool.slice();

    // Prepare options for prep / shuffled options for exam modes
    const shufOpts = shouldShuffleOptions(mode, state.sliceSpec, secPool.length);
    const optLimit = getOptionLimit(state.sliceSpec, secPool.length);
    state.shuffledMap = {};
    for (const q of state.basePool) {
      state.shuffledMap[q.id] = buildOptionsList(q, shufOpts, optLimit);
    }

    populateQuizDropdowns();
    elViewHome.classList.add("hidden");
    elViewQuiz.classList.remove("hidden");
    elTopbarSession.classList.remove("hidden");
    elSummaryBanner.classList.add("hidden");

    startTimer();
    renderQuiz();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applySearchFilter() {
    const qStr = state.searchQuery.trim().toLowerCase();
    if (!qStr || state.mode !== "prep") {
      state.questions = state.basePool.slice();
    } else {
      state.questions = state.basePool.filter((q) => {
        const hay = `${q.origNumber} ${q.question} ${q.answer} ${q.section} ${q.options.join(" ")} ${q.explanation || ""}`.toLowerCase();
        return hay.includes(qStr);
      });
    }
    state.currentIndex = 0;
    elSearchCount.textContent = qStr ? `${state.questions.length}/${state.basePool.length}` : "";
    renderQuiz();
  }

  // ---------------- Quiz Rendering (PDD KZ Interface) ----------------
  function getOptionsForQuestion(q) {
    if (!state.shuffledMap[q.id]) {
      const shufOpts = shouldShuffleOptions(state.mode, state.sliceSpec, state.basePool.length);
      const optLimit = getOptionLimit(state.sliceSpec, state.basePool.length);
      state.shuffledMap[q.id] = buildOptionsList(q, shufOpts, optLimit);
    }
    return state.shuffledMap[q.id];
  }

  function renderQuiz() {
    const mode = state.mode;
    const qs = state.questions;

    // Topbar
    elTopbarSubject.textContent = state.subject.title;
    elTopbarModePill.textContent = MODE_LABELS[mode];
    elTopbarModePill.className = `mode-pill mode-${mode}`;

    // Mode-specific controls visibility
    elSearchWrap.classList.toggle("hidden", mode !== "prep");
    elPrepPeekWrap.classList.toggle("hidden", mode !== "prep");
    elLegNeutral.classList.toggle("hidden", mode !== "exam2");
    elBtnFinish.classList.toggle("hidden", mode === "prep" || state.examFinished);

    // Metrics
    const answeredCount = qs.filter((q) => Boolean(state.responses[q.id])).length;
    const revealColors = mode === "exam1" || (mode === "exam2" && state.examFinished);
    let okCount = 0;
    let badCount = 0;
    if (mode !== "prep" && revealColors) {
      for (const q of qs) {
        const r = state.responses[q.id];
        if (r) {
          if (r.isCorrect) okCount++;
          else badCount++;
        }
      }
    } else if (mode === "prep") {
      for (const q of qs) {
        const r = state.responses[q.id];
        if (r) {
          if (r.isCorrect) okCount++;
          else badCount++;
        }
      }
    }

    elStatCorrect.textContent = mode === "exam2" && !state.examFinished ? "—" : okCount;
    elStatWrong.textContent = mode === "exam2" && !state.examFinished ? "—" : badCount;
    elStatProgress.textContent = `${answeredCount}/${qs.length}`;

    elNumbersTitle.textContent =
      mode === "prep"
        ? `Навигация по вопросам (${qs.length})`
        : mode === "exam1"
        ? `ПДД Экзамен v1 · Номера вопросов (${qs.length})`
        : state.examFinished
        ? `Результаты экзамена v2 (${qs.length})`
        : `Строгий экзамен v2 · Номера вопросов (${qs.length})`;

    // Top PDD Numbered Grid
    if (qs.length === 0) {
      elNumGrid.innerHTML = `<span style="font-size:13px;color:var(--text-dim)">Нет вопросов по запросу.</span>`;
      elQText.innerHTML = "<p>По данному фильтру вопросов не найдено.</p>";
      elQOptions.innerHTML = "";
      elQFeedback.classList.add("hidden");
      elQExpBox.classList.add("hidden");
      return;
    }

    if (state.currentIndex >= qs.length) state.currentIndex = qs.length - 1;
    if (state.currentIndex < 0) state.currentIndex = 0;

    elNumGrid.innerHTML = qs
      .map((q, idx) => {
        const resp = state.responses[q.id];
        const cls = ["q-num-btn"];
        if (idx === state.currentIndex) cls.push("is-current");
        if (resp) {
          if (mode === "exam2" && !state.examFinished) {
            cls.push("is-answered");
          } else {
            cls.push(resp.isCorrect ? "is-correct" : "is-wrong");
          }
        }
        return `<button type="button" class="${cls.join(" ")}" data-idx="${idx}" title="Вопрос ${idx + 1} (№${q.origNumber})">${idx + 1}</button>`;
      })
      .join("");

    elNumGrid.querySelectorAll(".q-num-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.currentIndex = Number(btn.dataset.idx);
        renderQuiz();
      });
    });

    // Scroll active number button smoothly into view inside the strip (centered on mobile horizontal strip)
    const activeNumBtn = elNumGrid.querySelector(".q-num-btn.is-current");
    if (activeNumBtn) {
      activeNumBtn.scrollIntoView({ block: "nearest", inline: "center" });
    }

    if (elMobilePos) {
      elMobilePos.textContent = `${state.currentIndex + 1} / ${qs.length}`;
    }

    // Current Question
    const q = qs[state.currentIndex];
    const opts = getOptionsForQuestion(q);
    const resp = state.responses[q.id];
    const showPrepAns = mode === "prep" && state.prepShowAnswer;
    const isRevealed =
      showPrepAns ||
      (mode === "exam1" && Boolean(resp)) ||
      (mode === "exam2" && state.examFinished) ||
      (mode === "prep" && Boolean(resp));

    elQPosBadge.textContent = `Вопрос ${state.currentIndex + 1} из ${qs.length}`;
    elQOrigBadge.textContent = `№${q.origNumber} в документе`;
    elQSectionBadge.textContent = q.section;

    const isBm = Boolean(store.bookmarks[q.id]);
    elBookmarkBtn.textContent = isBm ? "★ В сложных" : "☆ В сложные";
    elBookmarkBtn.classList.toggle("is-bookmarked", isBm);

    elQText.innerHTML = renderRichText(q.question);

    // Options
    const isLocked = mode === "exam1" ? Boolean(resp) || state.examFinished : mode === "exam2" && state.examFinished;

    elQOptions.innerHTML = opts
      .map((opt, optIdx) => {
        const cls = ["opt-btn"];
        let tagHtml = "";
        const optText = opt.text;
        const isTrueOpt = opt.isCorrect;
        const isChosen = resp && resp.chosenIdx === optIdx;

        if (mode === "exam2" && !state.examFinished) {
          if (isChosen) {
            cls.push("opt-selected-neutral");
            tagHtml = `<span class="opt-tag" style="background:var(--answered-border);color:#fff">Выбран</span>`;
          }
        } else if (isRevealed) {
          if (isTrueOpt) {
            cls.push("opt-correct");
            tagHtml = `<span class="opt-tag">${isChosen ? "✓ Верно" : "✓ Правильный ответ"}</span>`;
          } else if (isChosen && !resp.isCorrect) {
            cls.push("opt-wrong");
            tagHtml = `<span class="opt-tag">✗ Ваш выбор</span>`;
          }
        }

        return `
          <button type="button" class="${cls.join(" ")}" data-opt-idx="${optIdx}" ${isLocked ? "disabled" : ""}>
            <span class="opt-key">${LETTERS[optIdx] || optIdx + 1}</span>
            <span class="opt-body rich-content">${renderRichText(optText)}</span>
            ${tagHtml}
          </button>
        `;
      })
      .join("");

    elQOptions.querySelectorAll(".opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleSelectOption(Number(btn.dataset.optIdx)));
    });

    // Feedback Banner
    if (resp && (mode === "exam1" || (mode === "exam2" && state.examFinished) || (mode === "prep" && resp))) {
      elQFeedback.classList.remove("hidden", "is-ok", "is-err");
      if (resp.isCorrect) {
        elQFeedback.classList.add("is-ok");
        elQFeedback.innerHTML = `<span>✓ Верный ответ!</span>`;
      } else {
        elQFeedback.classList.add("is-err");
        elQFeedback.innerHTML = `<span>✗ Неверно. Правильный вариант выделен зелёным.</span>`;
      }
    } else if ((mode === "exam1" || mode === "exam2") && state.examFinished && !resp) {
      elQFeedback.classList.remove("hidden", "is-ok");
      elQFeedback.classList.add("is-err");
      elQFeedback.innerHTML = `<span>Вопрос остался без ответа.</span>`;
    } else {
      elQFeedback.classList.add("hidden");
    }

    // Explanation Box
    const showExp =
      showPrepAns ||
      (mode === "prep" && Boolean(resp)) ||
      (mode === "exam1" && (Boolean(resp) || state.examFinished)) ||
      (mode === "exam2" && state.examFinished);

    if (showExp) {
      elQExpBox.classList.remove("hidden");
      const expTitleEl = elQExpBox.querySelector(".exp-title");
      if (expTitleEl) {
        expTitleEl.textContent =
          state.subject.kind === "oral" || state.subject.kind === "authored"
            ? "Толық жауап және талдау (Устная сессия)"
            : "Правильный ответ и разбор";
      }
      elQAnsChip.innerHTML = `Ответ: ${renderRichText(q.answer).replace(/^<p>|<\/p>$/g, "")}`;
      elQExpBody.innerHTML = renderRichText(q.explanation);
    } else {
      elQExpBox.classList.add("hidden");
    }

    // Nav Footer Buttons
    elBtnPrev.disabled = state.currentIndex <= 0;
    if (state.currentIndex >= qs.length - 1) {
      if ((mode === "exam1" || mode === "exam2") && !state.examFinished) {
        elBtnNext.textContent = "Завершить экзамен ✓";
        elBtnNext.disabled = false;
      } else {
        elBtnNext.textContent = "Конец списка";
        elBtnNext.disabled = true;
      }
    } else {
      elBtnNext.textContent = "Следующий →";
      elBtnNext.disabled = false;
    }

    updateGlobalStatsUI();
  }

  function handleSelectOption(optIdx) {
    const qs = state.questions;
    if (!qs.length) return;
    const q = qs[state.currentIndex];
    if (!q) return;

    const opts = getOptionsForQuestion(q);
    if (optIdx < 0 || optIdx >= opts.length) return;

    if (state.mode === "exam1" && (state.responses[q.id] || state.examFinished)) return;
    if (state.mode === "exam2" && state.examFinished) return;

    const chosenOpt = opts[optIdx];
    const chosenText = chosenOpt.text;
    const isCorrect = chosenOpt.isCorrect;

    state.responses[q.id] = {
      chosenIdx: optIdx,
      chosenText,
      isCorrect,
    };

    // Immediately record progress in exam1 & prep; for exam2 record upon finish!
    if (state.mode !== "exam2") {
      if (isCorrect) {
        store.solved[q.id] = true;
        delete store.wrong[q.id];
      } else {
        store.wrong[q.id] = true;
      }
      saveStore();
    }

    renderQuiz();
  }

  function finishStrictExam() {
    if (state.mode !== "exam2" && state.mode !== "exam1") return;
    state.examFinished = true;
    const qs = state.questions;
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    for (const q of qs) {
      const r = state.responses[q.id];
      if (!r) {
        unanswered++;
        store.wrong[q.id] = true;
      } else if (r.isCorrect) {
        correct++;
        store.solved[q.id] = true;
        delete store.wrong[q.id];
      } else {
        wrong++;
        store.wrong[q.id] = true;
      }
    }
    saveStore();

    const total = qs.length || 1;
    const pct = Math.round((correct / total) * 100);
    const passed = pct >= 60;

    elSummaryBanner.classList.remove("hidden");
    elSummaryBanner.innerHTML = `
      <div class="summary-card ${passed ? "passed" : "failed"}">
        <div>
          <h3 class="summary-title">${passed ? "🎉 Экзамен сдан!" : "📚 Нужно ещё повторить"}</h3>
          <p class="summary-sub">
            Нажимайте на цветные номера вопросов сверху, чтобы увидеть свои ошибки и подробный разбор.
          </p>
        </div>
        <div class="summary-metrics">
          <div class="sum-stat"><small>Балл</small><strong>${pct}%</strong></div>
          <div class="sum-stat"><small>Верно</small><strong style="color:var(--green)">${correct}</strong></div>
          <div class="sum-stat"><small>Ошибки</small><strong style="color:var(--red)">${wrong + unanswered}</strong></div>
          <div class="sum-stat"><small>Время</small><strong>${formatTime(state.timerSeconds)}</strong></div>
          <button type="button" class="btn btn-primary btn-sm" id="sum-retry-btn">Новый билет</button>
          ${
            wrong + unanswered > 0
              ? `<button type="button" class="btn btn-outline btn-sm" id="sum-err-btn">Разбор ошибок</button>`
              : ""
          }
        </div>
      </div>
    `;

    const retryBtn = $("sum-retry-btn");
    if (retryBtn) retryBtn.addEventListener("click", restartCurrentSession);

    const errBtn = $("sum-err-btn");
    if (errBtn) {
      errBtn.addEventListener("click", () => {
        const firstWrongIdx = qs.findIndex((q) => !state.responses[q.id] || !state.responses[q.id].isCorrect);
        if (firstWrongIdx !== -1) {
          state.currentIndex = firstWrongIdx;
          renderQuiz();
        }
      });
    }

    renderQuiz();
    elSummaryBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function restartCurrentSession() {
    startQuizSession({
      subject: state.subject,
      mode: state.mode,
      sectionFilter: state.sectionFilter,
      sliceSpec: state.sliceSpec,
    });
  }

  function goHome() {
    stopTimer();
    elViewQuiz.classList.add("hidden");
    elTopbarSession.classList.add("hidden");
    elViewHome.classList.remove("hidden");
    renderHome();
  }

  // ---------------- Quiz Controls Listeners ----------------
  $("btn-home").addEventListener("click", goHome);
  $("btn-back-home").addEventListener("click", goHome);

  elSecSelect.addEventListener("change", () => {
    startQuizSession({
      subject: state.subject,
      mode: state.mode,
      sectionFilter: elSecSelect.value,
      sliceSpec: "all",
    });
  });

  elTicketSelect.addEventListener("change", () => {
    if (elTicketSelect.value === "__open_custom__") {
      const validVals = new Set(Array.from(elTicketSelect.options).map((o) => o.value));
      elTicketSelect.value = validVals.has(state.sliceSpec) ? state.sliceSpec : "all";
      if (state.subject) {
        openSubjectModal(state.subject.id, { initialSlice: "custom", fromCurrentQuiz: true });
      }
      return;
    }
    startQuizSession({
      subject: state.subject,
      mode: state.mode,
      sectionFilter: state.sectionFilter,
      sliceSpec: elTicketSelect.value,
    });
  });

  if (elBtnOpenRange) {
    elBtnOpenRange.addEventListener("click", () => {
      if (state.subject) {
        openSubjectModal(state.subject.id, { initialSlice: "custom", fromCurrentQuiz: true });
      }
    });
  }

  elModeSelect.addEventListener("change", () => {
    const newMode = elModeSelect.value;
    state.homeMode = newMode;
    store.preferredMode = newMode;
    saveStore();
    startQuizSession({
      subject: state.subject,
      mode: newMode,
      sectionFilter: state.sectionFilter,
      sliceSpec: state.sliceSpec,
    });
  });

  elSearchInput.addEventListener("input", () => {
    state.searchQuery = elSearchInput.value;
    applySearchFilter();
  });

  elPrepShowChk.addEventListener("change", () => {
    state.prepShowAnswer = elPrepShowChk.checked;
    renderQuiz();
  });

  elBookmarkBtn.addEventListener("click", () => {
    const q = state.questions[state.currentIndex];
    if (!q) return;
    if (store.bookmarks[q.id]) delete store.bookmarks[q.id];
    else store.bookmarks[q.id] = true;
    saveStore();
    renderQuiz();
  });

  elBtnFinish.addEventListener("click", () => {
    if (state.mode === "exam2") {
      finishStrictExam();
    } else if (state.mode === "exam1") {
      finishStrictExam();
    }
  });

  elBtnRestart.addEventListener("click", restartCurrentSession);

  elBtnPrev.addEventListener("click", () => {
    if (state.currentIndex > 0) {
      state.currentIndex--;
      renderQuiz();
    }
  });

  elBtnNext.addEventListener("click", () => {
    if (state.currentIndex < state.questions.length - 1) {
      state.currentIndex++;
      renderQuiz();
    } else if ((state.mode === "exam1" || state.mode === "exam2") && !state.examFinished) {
      finishStrictExam();
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if ($("schedule-modal") && !$("schedule-modal").classList.contains("hidden")) {
        closeScheduleModal();
        return;
      }
      if ($("network-modal") && !$("network-modal").classList.contains("hidden")) {
        closeNetworkModal();
        return;
      }
      if (!elModal.classList.contains("hidden")) {
        closeSubjectModal();
        return;
      }
    }
    if (elViewQuiz.classList.contains("hidden")) return;
    if (
      elModal.classList.contains("hidden") &&
      (!$("network-modal") || $("network-modal").classList.contains("hidden")) &&
      (!$("schedule-modal") || $("schedule-modal").classList.contains("hidden"))
    ) {
      // ok
    } else {
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (state.currentIndex > 0) {
        state.currentIndex--;
        renderQuiz();
      }
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex++;
        renderQuiz();
      }
    } else if (/^[1-6]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      const q = state.questions[state.currentIndex];
      if (q && idx < getOptionsForQuestion(q).length) {
        e.preventDefault();
        handleSelectOption(idx);
      }
    }
  });

  // ---------------- Exam Schedule Modal ----------------
  const elBtnSchedule = $("btn-schedule");
  const elSchedModal = $("schedule-modal");
  const elSchedBody = $("sched-modal-body");
  const elSchedClose = $("sched-modal-close");
  const elSchedOk = $("sched-modal-ok");

  function openScheduleModal() {
    if (!elSchedModal || !elSchedBody) return;
    const { items, nextExam } = getScheduleEvaluated();
    elSchedBody.innerHTML = `
      <div class="sched-modal-summary">
        <div class="sched-next-banner">${buildNextExamBannerText(nextExam)}</div>
        <div class="sched-legend-pills">
          <span class="sched-mini-pill">💻 5 тестов · Главный корпус</span>
          <span class="sched-mini-pill is-b4">🗣 2 устных · Корпус №4 (Г)</span>
        </div>
      </div>
      <div class="sched-list is-in-modal">${renderScheduleRowsHtml(items)}</div>
    `;
    bindSchedulePrepButtons(elSchedBody);
    elSchedModal.classList.remove("hidden");
  }

  function closeScheduleModal() {
    if (!elSchedModal) return;
    elSchedModal.classList.add("hidden");
  }

  if (elBtnSchedule) elBtnSchedule.addEventListener("click", openScheduleModal);
  if (elSchedClose) elSchedClose.addEventListener("click", closeScheduleModal);
  if (elSchedOk) elSchedOk.addEventListener("click", closeScheduleModal);
  if (elSchedModal) {
    elSchedModal.addEventListener("click", (e) => {
      if (e.target === elSchedModal) closeScheduleModal();
    });
  }

  // ---------------- Network & Radmin VPN Auto-Discovery Modal ----------------
  const elBtnNetwork = $("btn-network");
  const elNetModal = $("network-modal");
  const elNetBody = $("net-modal-body");
  const elNetClose = $("net-modal-close");
  const elNetOk = $("net-modal-ok");
  const elNetScan = $("net-modal-scan");

  function copyTextToClipboard(text, btnEl) {
    const done = () => {
      if (!btnEl) return;
      const prev = btnEl.textContent;
      btnEl.textContent = "✓ Скопировано";
      setTimeout(() => {
        btnEl.textContent = prev;
      }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } catch (_) {}
      document.body.removeChild(ta);
    }
  }

  function renderLinkRowHtml(label, url, isRadmin = false, showOpen = false) {
    return `
      <div class="net-link-card ${isRadmin ? "is-radmin" : ""}">
        <div class="net-link-info">
          <span class="net-link-label">${escapeHtml(label)}</span>
          <span class="net-link-url">${escapeHtml(url)}</span>
        </div>
        <div class="net-link-actions">
          <button type="button" class="btn btn-outline btn-xs js-copy-url" data-url="${escapeHtml(url)}">Копировать</button>
          ${
            showOpen
              ? `<a class="btn btn-primary btn-xs" href="${escapeHtml(url)}" target="_blank" rel="noopener" style="text-decoration:none">Открыть →</a>`
              : ""
          }
        </div>
      </div>
    `;
  }

  async function loadAndRenderNetworkModal(activeScan = false) {
    if (!elNetBody) return;
    if (activeScan && elNetScan) {
      elNetScan.disabled = true;
      elNetScan.textContent = "⏳ Поиск в Radmin VPN...";
    } else {
      elNetBody.innerHTML = `<div class="net-loading">Определение сетевых адаптеров и Radmin VPN...</div>`;
    }

    try {
      const endpoint = activeScan ? "api/network?scan=1" : "api/network";
      const res = await fetch(endpoint, { cache: "no-store" });
      if (!res.ok) throw new Error("static_host");
      const info = await res.json();
      if (!info || !info.supported) throw new Error("static_host");

      const linkRows = [];
      if (Array.isArray(info.radmin) && info.radmin.length > 0) {
        for (const r of info.radmin) {
          linkRows.push(renderLinkRowHtml(`🟢 Radmin VPN (${r.name}) — для друзей в сети`, r.url, true));
        }
      } else {
        linkRows.push(`
          <div class="net-note">
            <b>Radmin VPN сейчас не обнаружен на этом устройстве.</b><br/>
            Включите Radmin VPN и подключитесь к общей комнате, затем нажмите «🔍 Найти устройства в Radmin VPN» — адрес подхватится автоматически.
          </div>
        `);
      }

      if (info.hostnameUrl) {
        linkRows.push(renderLinkRowHtml(`Имя компьютера в сети (${info.hostname})`, info.hostnameUrl));
      }
      if (Array.isArray(info.lan)) {
        for (const l of info.lan) {
          linkRows.push(renderLinkRowHtml(`Локальная сеть Wi-Fi / LAN (${l.name})`, l.url));
        }
      }
      if (info.localUrl) {
        linkRows.push(renderLinkRowHtml("Локально (этот компьютер)", info.localUrl));
      }

      const peers = Array.isArray(info.discoveredServers) ? info.discoveredServers : [];
      const peersHtml =
        peers.length > 0
          ? peers
              .map((p) =>
                renderLinkRowHtml(
                  `${p.via} · Сервер ${p.hostname}`,
                  p.url,
                  p.via === "Radmin VPN",
                  true
                )
              )
              .join("")
          : `<div class="net-note">Других запущенных серверов Sessione Prep в вашей сети Radmin VPN сейчас не обнаружено.</div>`;

      const clients = (info.activeClients && info.activeClients.devices) || [];
      const clientsHtml =
        clients.length > 0
          ? `<div class="net-chips">${clients
              .map(
                (c) =>
                  `<span class="stat-chip">${c.isRadmin ? "🟢 " : ""}${escapeHtml(c.ip)} · <b>${escapeHtml(c.via)}</b></span>`
              )
              .join("")}</div>`
          : `<div class="net-note">Пока подключено только ваше устройство.</div>`;

      elNetBody.innerHTML = `
        <div class="net-section">
          <div class="panel-label">Адреса этого сервера (определены автоматически)</div>
          ${linkRows.join("")}
        </div>

        <div class="net-section">
          <div class="panel-label">Другие серверы Sessione в сети Radmin VPN (${peers.length})</div>
          ${peersHtml}
        </div>

        <div class="net-section">
          <div class="panel-label">Активные подключённые устройства (${clients.length})</div>
          ${clientsHtml}
        </div>

        <div class="net-note">
          💡 <b>Много устройств в Radmin VPN:</b> другие участники могут просто запустить <code>find-radmin.bat</code> — скрипт сам найдёт сервер в сети без ручного ввода IP. У каждого участника свой независимый прогресс и ошибки в браузере.
        </div>
      `;
    } catch (_) {
      const currentUrl = window.location.origin + window.location.pathname;
      elNetBody.innerHTML = `
        <div class="net-section">
          <div class="panel-label">Текущий адрес сайта</div>
          ${renderLinkRowHtml("Публичная / текущая ссылка", currentUrl, false)}
        </div>
        <div class="net-note">
          Сайт сейчас открыт в облачном / статическом режиме (Vercel или GitHub Pages) — работает с любого телефона без включения ПК.<br/>
          📱 <b>Офлайн-режим в университете:</b> нажмите в меню браузера <b>«На экран Домой» / «Установить приложение»</b> — все 1748 вопросов сохранятся на телефоне и будут открываться даже без интернета.<br/>
          💻 Для локальной раздачи в <b>Radmin VPN</b> запустите на ПК <code>start.bat</code>, а на других устройствах — <code>find-radmin.bat</code>.
        </div>
      `;
    } finally {
      if (elNetScan) {
        elNetScan.disabled = false;
        elNetScan.textContent = "🔍 Найти устройства в Radmin VPN";
      }
      elNetBody.querySelectorAll(".js-copy-url").forEach((btn) => {
        btn.addEventListener("click", () => copyTextToClipboard(btn.dataset.url, btn));
      });
    }
  }

  function openNetworkModal() {
    if (!elNetModal) return;
    elNetModal.classList.remove("hidden");
    loadAndRenderNetworkModal(false);
  }

  function closeNetworkModal() {
    if (!elNetModal) return;
    elNetModal.classList.add("hidden");
  }

  if (elBtnNetwork) elBtnNetwork.addEventListener("click", openNetworkModal);
  if (elNetClose) elNetClose.addEventListener("click", closeNetworkModal);
  if (elNetOk) elNetOk.addEventListener("click", closeNetworkModal);
  if (elNetScan) elNetScan.addEventListener("click", () => loadAndRenderNetworkModal(true));
  if (elNetModal) {
    elNetModal.addEventListener("click", (e) => {
      if (e.target === elNetModal) closeNetworkModal();
    });
  }

  // ---------------- Mobile Controls, Touch Swipes & PWA Offline Support ----------------
  if (elBtnMobileFilters && elQuizDropdowns) {
    elBtnMobileFilters.addEventListener("click", () => {
      const isOpen = elQuizDropdowns.classList.toggle("is-open");
      elBtnMobileFilters.setAttribute("aria-expanded", String(isOpen));
      elBtnMobileFilters.textContent = isOpen ? "Фильтры ▴" : "Фильтры ▾";
    });
  }

  if (elBtnToggleNumGrid && elNumGrid) {
    elBtnToggleNumGrid.addEventListener("click", () => {
      const expanded = elNumGrid.classList.toggle("is-expanded");
      elBtnToggleNumGrid.textContent = expanded ? "Свернуть ▴" : "Все № ▾";
    });
  }

  // Horizontal swipe left/right between questions on smartphones
  if (elQuestionCard) {
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    let ignoreSwipe = false;

    elQuestionCard.addEventListener(
      "touchstart",
      (e) => {
        if (!e.touches || e.touches.length !== 1) {
          ignoreSwipe = true;
          return;
        }
        const target = e.target;
        if (
          target &&
          target.closest &&
          target.closest(".rich-table-wrap, .code-block-wrap, pre, .math-block, input, select, textarea")
        ) {
          ignoreSwipe = true;
          return;
        }
        ignoreSwipe = false;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
      },
      { passive: true }
    );

    elQuestionCard.addEventListener(
      "touchend",
      (e) => {
        if (ignoreSwipe || !e.changedTouches || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        const dt = Date.now() - touchStartTime;

        if (dt <= 700 && Math.abs(dx) >= 65 && Math.abs(dx) > Math.abs(dy) * 1.8) {
          if (dx < 0 && state.currentIndex < state.questions.length - 1) {
            state.currentIndex++;
            renderQuiz();
          } else if (dx > 0 && state.currentIndex > 0) {
            state.currentIndex--;
            renderQuiz();
          }
        }
      },
      { passive: true }
    );
  }

  // PWA Install Prompt & Offline Service Worker Registration
  const elBtnInstallPwa = $("btn-install-pwa");
  let deferredInstallPrompt = null;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (elBtnInstallPwa) elBtnInstallPwa.classList.remove("hidden");
  });

  if (elBtnInstallPwa) {
    elBtnInstallPwa.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch (_) {}
      deferredInstallPrompt = null;
      elBtnInstallPwa.classList.add("hidden");
    });
  }

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (elBtnInstallPwa) elBtnInstallPwa.classList.add("hidden");
  });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // Boot
  renderHome();
})();
