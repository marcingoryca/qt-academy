/* ============================================================
   SIGNAL — logika platformy (SPA, hash routing)
   ============================================================ */
(function () {
  const D = window.QT_DATA;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const WI = window.WI;
  const KEY = "signal.v1";
  const LANG_KEY = "qt-academy-lang";

  let LANG = "pl";
  try {
    const asked = new URLSearchParams(location.search).get("lang");
    LANG = (asked === "en" || asked === "pl")
      ? asked
      : (localStorage.getItem(LANG_KEY) === "en" ? "en" : "pl");
    if (asked === "en" || asked === "pl") localStorage.setItem(LANG_KEY, LANG);
  } catch (e) { LANG = "pl"; }
  window.QT_LANG = LANG;

  const L = (pl, en) => (LANG === "en" ? en : pl);
  const tx = (v) => {
    if (v && typeof v === "object" && !Array.isArray(v) && "pl" in v) return v[LANG] || v.pl;
    return v == null ? "" : v;
  };
  const lessonsLabel = (n) => window.VD.lessonsLabel(n, LANG);
  const coursesLabel = (n) => window.VD.coursesLabel(n, LANG);
  const questionsLabel = (n) => window.VD.questionsLabel(n, LANG);

  /* ---------- indeksy ---------- */
  const lessonById = {};
  const courseById = {};
  const pathById = {};
  const allLessons = [];
  D.courses.forEach((course, ci) => {
    course.index = ci;
    courseById[course.id] = course;
    course.lessonOrder.forEach((lesson) => {
      lesson.courseId = course.id;
      lessonById[lesson.id] = lesson;
      allLessons.push(lesson);
    });
  });
  allLessons.forEach((lesson, i) => { lesson.globalIndex = i; });
  D.paths.forEach((path) => { pathById[path.id] = path; });

  const LEVELS = [
    { min: 0, pl: "Nowicjusz", en: "Novice" },
    { min: 200, pl: "Adept", en: "Adept" },
    { min: 500, pl: "Praktyk", en: "Practitioner" },
    { min: 900, pl: "Rzemieślnik", en: "Craftsman" },
    { min: 1400, pl: "Twórca", en: "Creator" },
    { min: 1900, pl: "Mistrz", en: "Master" },
    { min: 2500, pl: "Ninja", en: "Ninja" }
  ];

  const LEVEL_FILTERS = [
    { id: "basics", pl: "Podstawy", en: "Basics" },
    { id: "basics-plus", pl: "Podstawy+", en: "Basics+" },
    { id: "intermediate", pl: "Średni", en: "Intermediate" },
    { id: "advanced", pl: "Zaawansowany", en: "Advanced" }
  ];

  const levelLabel = (id) => {
    const found = LEVEL_FILTERS.filter((lv) => lv.id === id)[0];
    return found ? tx(found) : id;
  };

  /* ---------- stan ---------- */
  let state = {
    completed: [],
    quizzes: {},
    notes: {},
    lastLesson: null,
    days: []
  };

  function loadState() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { raw = null; }
    if (!raw || typeof raw !== "object") return;
    state.completed = Array.isArray(raw.completed) ? raw.completed.filter((id) => lessonById[id]) : [];
    state.quizzes = raw.quizzes && typeof raw.quizzes === "object" ? raw.quizzes : {};
    state.notes = raw.notes && typeof raw.notes === "object" ? raw.notes : {};
    state.lastLesson = lessonById[raw.lastLesson] ? raw.lastLesson : null;
    state.days = Array.isArray(raw.days) ? raw.days.filter((d) => typeof d === "string") : [];
  }

  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function isDone(id) { return state.completed.indexOf(id) !== -1; }

  function dateKey(d) {
    const y = d.getFullYear();
    const m = ("0" + (d.getMonth() + 1)).slice(-2);
    const day = ("0" + d.getDate()).slice(-2);
    return y + "-" + m + "-" + day;
  }

  function markToday() {
    const key = dateKey(new Date());
    if (state.days.indexOf(key) === -1) {
      state.days.push(key);
      if (state.days.length > 180) state.days = state.days.slice(-180);
    }
  }

  function calcStreak() {
    const set = new Set(state.days);
    const d = new Date();
    if (!set.has(dateKey(d))) {
      d.setDate(d.getDate() - 1);
      if (!set.has(dateKey(d))) return 0;
    }
    let n = 0;
    while (set.has(dateKey(d))) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }

  function courseStats(course) {
    const total = course.lessonOrder.length;
    let done = 0;
    course.lessonOrder.forEach((lesson) => { if (isDone(lesson.id)) done++; });
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function pathStats(path) {
    let done = 0, total = 0;
    path.courses.forEach((id) => {
      const course = courseById[id];
      if (!course) return;
      const s = courseStats(course);
      done += s.done;
      total += s.total;
    });
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function computeXP() {
    let xp = 0;
    allLessons.forEach((lesson) => { if (isDone(lesson.id)) xp += lesson.xp; });
    D.courses.forEach((course) => {
      const q = state.quizzes[course.id];
      if (q) xp += (q.correct || 0) * 15;
    });
    return xp;
  }

  function levelInfo(xp) {
    let i = 0;
    for (let k = 0; k < LEVELS.length; k++) {
      if (xp >= LEVELS[k].min) i = k;
    }
    const cur = LEVELS[i];
    const next = LEVELS[i + 1];
    const span = next ? next.min - cur.min : 1;
    return {
      index: i,
      name: LANG === "en" ? cur.en : cur.pl,
      min: cur.min,
      next: next ? next.min : null,
      progress: next ? Math.max(0, Math.min(1, (xp - cur.min) / span)) : 1,
      toNext: next ? Math.max(0, next.min - xp) : 0
    };
  }

  function completedCourses() {
    return D.courses.filter((c) => courseStats(c).done === c.lessonOrder.length).length;
  }

  function quizPerfect() {
    return D.courses.some((c) => {
      const q = state.quizzes[c.id];
      return q && q.total > 0 && q.correct === q.total;
    });
  }

  function courseLessonsDone(id) {
    const c = courseById[id];
    if (!c) return 0;
    return c.lessonOrder.filter((l) => isDone(l.id)).length;
  }

  function courseComplete(id) {
    const c = courseById[id];
    return !!c && c.lessonOrder.length > 0 && courseStats(c).done === c.lessonOrder.length;
  }

  const ACHIEVEMENT_TESTS = {
    "first-step": () => state.completed.length >= 1,
    "warm-up": () => state.completed.length >= 5,
    "half-way": () => state.completed.length >= 20,
    "course-clear": () => completedCourses() >= 1,
    "perfect": quizPerfect,
    "signals": () => courseComplete("sygnaly"),
    "modelview": () => courseComplete("modele"),
    "qml": () => courseComplete("qml"),
    "threads": () => courseComplete("watki"),
    "performance": () => courseComplete("wydajnosc"),
    "ninja": () => courseComplete("ninja"),
    "streak": () => calcStreak() >= 3,
    "collector": () => completedCourses() >= 2,
    "master": () => state.completed.length >= allLessons.length
  };

  function isUnlocked(a) {
    const fn = ACHIEVEMENT_TESTS[a.id];
    return fn ? !!fn() : false;
  }

  function unlockedSet() {
    const set = new Set();
    D.achievements.forEach((a) => { if (isUnlocked(a)) set.add(a.id); });
    return set;
  }

  loadState();

  /* ---------- chrome ---------- */
  const appEl = document.getElementById("app");
  const viewEl = document.getElementById("view");
  const crumbsEl = document.getElementById("crumbs");

  function setCrumbs(items) {
    crumbsEl.innerHTML = items.map((it, i) => {
      const sep = i ? '<span class="sep">/</span>' : "";
      const inner = it.href
        ? '<a href="' + it.href + '">' + it.label + "</a>"
        : "<span>" + it.label + "</span>";
      return sep + inner;
    }).join("");
  }

  function updateChrome() {
    const xp = computeXP();
    const lvl = levelInfo(xp);
    const xpPill = document.getElementById("xpPill");
    if (xpPill) {
      xpPill.innerHTML = '<span class="spark">' + WI("spark") + "</span><strong>" + xp + "</strong> XP";
    }
    const prof = document.getElementById("sideProfile");
    if (prof) {
      prof.innerHTML =
        '<span class="avatar">Q</span>' +
        '<span class="who"><strong>' + L("Programista", "Developer") + '</strong><span>' + lvl.name + " · " + xp + ' XP</span></span>' +
        '<span class="lvl">LVL ' + (lvl.index + 1) + "</span>";
    }
    const catCount = document.querySelector('.side-link[data-section="courses"] .count');
    if (catCount) catCount.textContent = D.courses.length;
  }

  function applyChromeLang() {
    document.documentElement.lang = LANG;
    document.documentElement.dataset.lang = LANG;
    window.QT_LANG = LANG;
    $$("[data-pl]").forEach((el) => {
      el.textContent = LANG === "en" ? (el.dataset.en || el.dataset.pl) : el.dataset.pl;
    });
    $$("[data-pl-html]").forEach((el) => {
      el.innerHTML = LANG === "en" ? (el.dataset.enHtml || el.dataset.plHtml) : el.dataset.plHtml;
    });
    $$("[data-pl-ph]").forEach((el) => {
      el.setAttribute("placeholder", LANG === "en" ? (el.dataset.enPh || el.dataset.plPh) : el.dataset.plPh);
    });
    $$("[data-pl-aria]").forEach((el) => {
      el.setAttribute("aria-label", LANG === "en" ? (el.dataset.enAria || el.dataset.plAria) : el.dataset.plAria);
    });
    $$("[data-pl-title]").forEach((el) => {
      el.setAttribute("title", LANG === "en" ? (el.dataset.enTitle || el.dataset.plTitle) : el.dataset.plTitle);
    });
    $$(".lang-switch button").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === LANG);
    });
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content", LANG === "en"
        ? "Learn Qt from the basics to ninja level: QObject, signals and slots, widgets, model/view, QML, threads, networking, architecture and performance. Pure theory, with a PL/EN switch — run the code in your own Qt Creator."
        : "Naucz się Qt od podstaw do poziomu ninja: QObject, sygnały i sloty, widgety, model/view, QML, wątki, sieć, architektura i wydajność. Czysta teoria po polsku lub angielsku — kod uruchamiasz we własnym Qt Creator.");
    }
    $$('a[href^="index.html"]').forEach((a) => {
      const hashAt = a.getAttribute("href").indexOf("#");
      const raw = a.getAttribute("href");
      const base = (hashAt === -1 ? raw : raw.slice(0, hashAt)).split("?")[0];
      const hash = hashAt === -1 ? "" : raw.slice(hashAt);
      a.setAttribute("href", base + "?lang=" + LANG + hash);
    });
  }

  function setLang(next) {
    LANG = next === "en" ? "en" : "pl";
    window.QT_LANG = LANG;
    try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* ignore */ }
    try {
      const url = new URL(location.href);
      url.searchParams.set("lang", LANG);
      history.replaceState(null, "", url);
    } catch (e) { /* ignore */ }
    applyChromeLang();
    updateChrome();
    render(true);
  }

  function setActiveNav(section) {
    $$(".side-link").forEach((a) => {
      a.classList.toggle("is-active", a.dataset.section === section);
    });
  }

  /* ---------- toast ---------- */
  function toast(html) {
    const stack = document.getElementById("toastStack");
    if (!stack) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = '<span class="toast-icon">' + WI("check") + "</span><span>" + html + "</span>";
    stack.appendChild(t);
    setTimeout(() => {
      t.classList.add("is-out");
      setTimeout(() => t.remove(), 260);
    }, 2600);
  }

  function celebrate(beforeAch, beforeLevel) {
    const afterAch = unlockedSet();
    const afterLevel = levelInfo(computeXP());
    const fresh = D.achievements.filter((a) => afterAch.has(a.id) && !beforeAch.has(a.id));
    fresh.forEach((a, i) => {
      setTimeout(() => toast(L("Odznaka: ", "Badge: ") + "<strong>" + esc(tx(a.title)) + "</strong>"), 350 + i * 250);
    });
    if (afterLevel.index > beforeLevel) {
      setTimeout(() => toast(L("Nowy poziom: ", "New level: ") + "<strong>" + afterLevel.name + "</strong>"), 200);
    }
  }

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pad2 = (n) => ("0" + n).slice(-2);
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  function courseNumber(course) { return pad2(course.index + 1); }

  function courseCard(course, withProgress) {
    const stats = courseStats(course);
    const num = courseNumber(course);
    const tag = course.path === "advanced" ? "QT NINJA" : "QT CORE";
    return (
      '<a class="course-card" href="#/course/' + course.id + '">' +
        '<div class="course-art motif-' + course.motif + '" style="--a:' + course.palette[0] + ';--b:' + course.palette[1] + '">' +
          '<span class="art-shape art-shape--one"></span>' +
          '<span class="art-shape art-shape--two"></span>' +
          '<span class="art-stroke"></span>' +
          '<span class="art-chip chip chip--level">' + esc(levelLabel(course.level)) + "</span>" +
          '<span class="art-tag">' + tag + " · " + num + "</span>" +
          '<span class="art-index">' + num + "</span>" +
        "</div>" +
        '<div class="course-body">' +
          "<h3>" + tx(course.title) + "</h3>" +
          "<p>" + tx(course.subtitle) + "</p>" +
          '<div class="course-meta">' +
            "<span>" + WI("book") + lessonsLabel(course.lessonOrder.length) + "</span>" +
            "<span>" + WI("clock") + course.hours + " h</span>" +
            '<span class="course-go">' + L("Otwórz ", "Open ") + WI("arrowRight") + "</span>" +
          "</div>" +
        "</div>" +
        (withProgress
          ? '<div class="card-progress"><div class="cp-top"><span>' + L("Postęp", "Progress") + '</span><span>' + stats.done + "/" + stats.total + " · " + stats.pct + '%</span></div><div class="progress"><span style="width:' + stats.pct + '%"></span></div></div>'
          : "") +
      "</a>"
    );
  }

  function courseSection(course) { return course.path; }

  /* ============================================================
     DASHBOARD
     ============================================================ */
  function renderDashboard() {
    setCrumbs([{ label: L("Panel nauki", "Learning panel") }]);
    const xp = computeXP();
    const lvl = levelInfo(xp);
    const streak = calcStreak();
    const doneCount = state.completed.filter((id) => lessonById[id]).length;
    const cc = completedCourses();

    let target = state.lastLesson ? lessonById[state.lastLesson] : null;
    if (!target || isDone(target.id)) {
      target = allLessons.filter((l) => !isDone(l.id))[0] || target || allLessons[0];
    }
    const targetCourse = courseById[target.courseId];
    const targetStats = courseStats(targetCourse);
    const isTargetDone = isDone(target.id);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? L("Dzień dobry", "Good morning") : hour < 18 ? L("Dobry dzień", "Good afternoon") : L("Dobry wieczór", "Good evening");

    const nextInCourses = [];
    D.courses.forEach((c) => {
      const lesson = c.lessonOrder.filter((l) => !isDone(l.id))[0];
      if (lesson) nextInCourses.push(lesson);
    });
    const recommended = nextInCourses.slice(0, 3);

    const nextPathCourse = function (path) {
      const ids = path.courses;
      for (let i = 0; i < ids.length; i++) {
        const c = courseById[ids[i]];
        if (c && courseStats(c).done < c.lessonOrder.length) return c;
      }
      return courseById[ids[0]];
    };

    const ringC = 2 * Math.PI * 26;
    const ringOffset = ringC * (1 - lvl.progress);

    const unlocked = D.achievements.filter((a) => isUnlocked(a));

    viewEl.innerHTML =
      '<div class="page-head">' +
        '<div>' +
          '<div class="eyebrow" style="margin-bottom:14px">' + L("Twoja pracownia", "Your workshop") + '</div>' +
          "<h1>" + greeting + ', <em>' + L("Programisto.", "Developer.") + '</em></h1>' +
          '<p>' + (doneCount === 0
            ? L("Zaczynasz od zera — dokładnie tak, jak trzeba. Pierwsza lekcja czeka poniżej.", "You are starting from zero — exactly as it should be. Your first lesson is waiting below.")
            : L("Masz " + doneCount + " z " + allLessons.length + " lekcji za sobą. Warsztat nabiera kształtu.", "You have " + doneCount + " of " + allLessons.length + " lessons behind you. Your workshop is taking shape.")) + "</p>" +
        "</div>" +
        '<div class="head-actions">' +
          '<a class="btn btn--ghost" href="#/courses">' + L("Katalog kursów", "Course catalog") + '</a>' +
          '<a class="btn btn--primary" href="#/lesson/' + target.id + '">' + L("Kontynuuj naukę ", "Continue learning ") + WI("arrowRight") + "</a>" +
        "</div>" +
      "</div>" +

      '<div class="dash-grid">' +
        '<div class="dash-col">' +
          '<div class="continue-card" style="--a:' + targetCourse.palette[0] + ";--b:" + targetCourse.palette[1] + '">' +
            '<div class="cc-art"></div>' +
            '<div class="cc-num">' + courseNumber(targetCourse) + "</div>" +
            '<div class="cc-top"><span class="chip">' + (isTargetDone ? L("Powtórka", "Review") : L("Kontynuuj naukę", "Continue learning")) + '</span><span class="chip">' + esc(levelLabel(targetCourse.level)) + "</span></div>" +
            "<h2>" + tx(target.title) + "</h2>" +
            "<p>" + tx(target.summary) + "</p>" +
            '<div class="continue-foot">' +
              '<div class="mini-progress">' +
                '<div class="lbl"><span>' + tx(targetCourse.title) + "</span><span>" + targetStats.pct + "%</span></div>" +
                '<div class="progress"><span style="width:' + targetStats.pct + '%"></span></div>' +
              "</div>" +
              '<a class="btn btn--primary btn--sm" href="#/lesson/' + target.id + '">' + (isTargetDone ? L("Powtórz lekcję", "Review lesson") : L("Otwórz lekcję", "Open lesson")) + " " + WI("play") + "</a>" +
            "</div>" +
          "</div>" +

          '<div class="stat-row">' +
            '<div class="stat-card"><div class="stat-top">' + WI("spark") + "<span>XP</span></div><strong>" + xp + "</strong><small>" + lvl.name + "</small></div>" +
            '<div class="stat-card"><div class="stat-top">' + WI("flame") + "<span>" + L("Seria", "Streak") + "</span></div><strong>" + streak + "</strong><small>" + (LANG === "en" ? (streak === 1 ? "day in a row" : "days in a row") : (streak === 1 ? "dzień z rzędu" : "dni z rzędu")) + "</small></div>" +
            '<div class="stat-card"><div class="stat-top">' + WI("book") + "<span>" + L("Lekcje", "Lessons") + "</span></div><strong>" + doneCount + "/" + allLessons.length + "</strong><small>" + L("ukończone", "completed") + "</small></div>" +
            '<div class="stat-card"><div class="stat-top">' + WI("award") + "<span>" + L("Kursy", "Courses") + "</span></div><strong>" + cc + "/" + D.courses.length + "</strong><small>" + L("zaliczone", "passed") + "</small></div>" +
          "</div>" +

          '<div class="panel">' +
            '<div class="panel-head"><h3>' + L("Polecane dalej", "Recommended next") + '</h3><a class="panel-link" href="#/courses">' + L("Cały katalog ", "Full catalog ") + WI("arrowRight") + "</a></div>" +
            '<div class="panel-body"><div class="recommended-list">' +
              (recommended.length
                ? recommended.map((lesson) => {
                    const course = courseById[lesson.courseId];
                    return (
                      '<a class="rec-item" href="#/lesson/' + lesson.id + '">' +
                        '<span class="rec-thumb" style="--a:' + course.palette[0] + ";--b:" + course.palette[1] + '"></span>' +
                        '<span class="rec-info"><strong>' + tx(lesson.title) + "</strong><span>" + tx(course.title) + "</span></span>" +
                        '<span class="rec-time">' + lesson.minutes + " min · +" + lesson.xp + " XP</span>" +
                      "</a>"
                    );
                  }).join("")
                : '<div class="tool-help" style="padding:12px 0">' + L("Wszystkie lekcje ukończone. Czas na powtórki, własne projekty i quizy — wróć do dowolnego kursu.", "All lessons completed. Time for review, your own projects and quizzes — revisit any course.") + "</div>") +
            "</div></div>" +
          "</div>" +
        "</div>" +

        '<div class="dash-col">' +
          '<div class="level-card">' +
            '<div class="level-top">' +
              '<div class="level-ring">' +
                '<svg viewBox="0 0 60 60"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#34d399"/></linearGradient></defs>' +
                  '<circle class="ring-bg" cx="30" cy="30" r="26"></circle>' +
                  '<circle class="ring-fill" cx="30" cy="30" r="26" stroke-dasharray="' + ringC.toFixed(1) + '" stroke-dashoffset="' + ringOffset.toFixed(1) + '"></circle>' +
                "</svg>" +
                '<span class="ring-label">' + (lvl.index + 1) + "</span>" +
              "</div>" +
              '<div class="level-info"><strong>' + lvl.name + "</strong><span>" + L("Poziom ", "Level ") + (lvl.index + 1) + L(" z ", " of ") + LEVELS.length + " · " + xp + " XP</span></div>" +
            "</div>" +
            '<div class="level-bar progress"><span style="width:' + (lvl.progress * 100).toFixed(1) + '%"></span></div>' +
            '<div class="level-foot"><span>' + (lvl.next ? L("Do awansu", "To next level") : L("Maksymalny poziom", "Maximum level")) + "</span><span>" + (lvl.next ? lvl.toNext + " XP" : "—") + "</span></div>" +
          "</div>" +

          '<div class="panel">' +
            '<div class="panel-head"><h3>' + L("Twoje ścieżki", "Your paths") + '</h3><a class="panel-link" href="#/courses">' + L("Program", "Program") + '</a></div>' +
            '<div class="panel-body"><div class="path-progress">' +
              D.paths.map((path) => {
                const ps = pathStats(path);
                const nextCourse = nextPathCourse(path);
                return (
                  '<div class="path-progress-item">' +
                    '<div class="pp-top"><span class="pp-title"><span class="pip ' + (path.id === "core" ? "pip--warm" : "") + '"></span>' + tx(path.title) + '</span><span class="pp-pct">' + ps.pct + "%</span></div>" +
                    '<div class="progress"><span style="width:' + ps.pct + '%"></span></div>' +
                    '<div class="pp-sub"><span>' + ps.done + "/" + ps.total + " " + L("lekcji", "lessons") + "</span>" +
                    '<a href="#/course/' + nextCourse.id + '">' + tx(nextCourse.title) + " " + WI("arrowRight") + "</a></div>" +
                  "</div>"
                );
              }).join("") +
            "</div></div>" +
          "</div>" +

          '<div class="panel">' +
            '<div class="panel-head"><h3>' + L("Odznaki", "Badges") + '</h3><a class="panel-link" href="#/badges">' + unlocked.length + "/" + D.achievements.length + "</a></div>" +
            '<div class="panel-body"><div class="badge-row">' +
              D.achievements.slice(0, 6).map((a) => (
                '<span class="badge-mini ' + (isUnlocked(a) ? "is-unlocked" : "") + '" title="' + esc(tx(a.title)) + '">' + WI(a.icon) + "</span>"
              )).join("") +
            "</div></div>" +
          "</div>" +
        "</div>" +
      "</div>";
  }

  /* ============================================================
     KATALOG
     ============================================================ */
  const catalogState = { path: "all", level: "all", q: "" };

  function filteredCourses() {
    const q = norm(catalogState.q.trim());
    return D.courses.filter((c) => {
      if (catalogState.path !== "all" && c.path !== catalogState.path) return false;
      if (catalogState.level !== "all" && c.level !== catalogState.level) return false;
      if (q) {
        const hay = norm(tx(c.title) + " " + tx(c.subtitle) + " " + tx(c.description) + " " + levelLabel(c.level));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  let catalogMounted = false;

  function paintCatalogBody() {
    const body = document.getElementById("catalogBody");
    if (!body) return;
    const list = filteredCourses();
    const count = document.getElementById("catCount");
    if (count) count.textContent = list.length + " / " + D.courses.length + " " + L("kursów", "courses");

    if (!list.length) {
      body.innerHTML =
        '<div class="empty-state">' + WI("search") +
          "<h3>" + L("Nic nie znaleziono", "Nothing found") + "</h3><p>" + L("Spróbuj innego hasła lub zmień filtr poziomu.", "Try another phrase or change the level filter.") + "</p>" +
          '<button class="btn btn--ghost btn--sm" data-action="clear-filters">' + L("Wyczyść filtry", "Clear filters") + "</button>" +
        "</div>";
      return;
    }

    const paths = catalogState.path === "all" ? D.paths : D.paths.filter((p) => p.id === catalogState.path);
    body.innerHTML = paths.map((path) => {
      const courses = list.filter((c) => c.path === path.id);
      if (!courses.length) return "";
      return (
        '<div class="catalog-section">' +
          '<div class="catalog-section-head"><span class="pip ' + (path.id === "core" ? "pip--warm" : "") + '"></span><h2>' + tx(path.title) + '</h2><span class="line"></span><span class="n">' + coursesLabel(courses.length) + "</span></div>" +
          '<div class="course-grid">' + courses.map((c) => courseCard(c, true)).join("") + "</div>" +
        "</div>"
      );
    }).join("");
  }

  function renderCatalog() {
    setCrumbs([{ label: L("Katalog kursów", "Course catalog") }]);
    viewEl.innerHTML =
      '<div class="page-head">' +
        '<div><div class="eyebrow" style="margin-bottom:14px">' + L("Program", "Program") + '</div>' +
        "<h1>" + L("Katalog <em>kursów.</em>", "Course <em>catalog.</em>") + "</h1>" +
        "<p>" + L("Dziesięć kursów w dwóch ścieżkach. Możesz zacząć od fundamentów albo wejść od razu w temat, który jest Ci potrzebny.", "Ten courses across two paths. Start with the foundations or jump straight into the topic you need.") + "</p></div>" +
      "</div>" +
      '<div class="catalog-toolbar">' +
        '<div class="filter-group" data-filter="path">' +
          '<button class="filter-btn ' + (catalogState.path === "all" ? "is-active" : "") + '" data-path="all">' + L("Wszystkie", "All") + "</button>" +
          D.paths.map((p) => '<button class="filter-btn ' + (catalogState.path === p.id ? "is-active" : "") + '" data-path="' + p.id + '">' + tx(p.title) + "</button>").join("") +
        "</div>" +
        '<div class="filter-group">' +
          '<button class="filter-btn ' + (catalogState.level === "all" ? "is-active" : "") + '" data-level="all">' + L("Każdy poziom", "Any level") + "</button>" +
          LEVEL_FILTERS.map((lv) => '<button class="filter-btn ' + (catalogState.level === lv.id ? "is-active" : "") + '" data-level="' + lv.id + '">' + tx(lv) + "</button>").join("") +
        "</div>" +
        '<input class="catalog-search" type="search" placeholder="' + L("Szukaj kursu…", "Search courses…") + '" value="' + esc(catalogState.q) + '" aria-label="' + L("Szukaj kursu", "Search courses") + '">' +
        '<span class="result-count" id="catCount"></span>' +
      "</div>" +
      '<div id="catalogBody"></div>';

    paintCatalogBody();

    $$("[data-path]").forEach((btn) => {
      btn.addEventListener("click", () => {
        catalogState.path = btn.dataset.path;
        $$("[data-path]").forEach((b) => b.classList.toggle("is-active", b === btn));
        paintCatalogBody();
      });
    });
    $$("[data-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        catalogState.level = btn.dataset.level;
        $$("[data-level]").forEach((b) => b.classList.toggle("is-active", b === btn));
        paintCatalogBody();
      });
    });
    const search = $(".catalog-search");
    if (search) {
      search.addEventListener("input", () => {
        catalogState.q = search.value;
        paintCatalogBody();
      });
    }
  }

  function renderPath(param) {
    const path = pathById[param];
    if (!path) return renderNotFound();
    const ps = pathStats(path);
    const courses = path.courses.map((id) => courseById[id]).filter(Boolean);
    setCrumbs([{ label: L("Katalog", "Catalog"), href: "#/courses" }, { label: tx(path.title) }]);
    const nextCourse = courses.filter((c) => courseStats(c).done < c.lessonOrder.length)[0] || courses[0];
    const nextLesson = nextCourse.lessonOrder.filter((l) => !isDone(l.id))[0] || nextCourse.lessonOrder[0];

    viewEl.innerHTML =
      '<div class="course-hero" style="--a:' + (path.id === "advanced" ? "#8b5cf6" : "#ec4899") + ";--b:" + (path.id === "advanced" ? "#6366f1" : "#0ea5e9") + '">' +
        '<div class="ch-eyebrow"><span class="chip">' + tx(path.label) + '</span><span class="chip chip--level">' + coursesLabel(courses.length) + "</span></div>" +
        "<h1>" + tx(path.title) + ' <em style="font-style:italic;color:var(--warm)">— ' + L("ścieżka", "path") + "</em></h1>" +
        "<p>" + tx(path.description) + "</p>" +
        '<div class="ch-meta"><span>' + WI("book") + lessonsLabel(ps.total) + '</span><span>' + WI("clock") + " " + L("ok. ", "approx. ") + Math.round(courses.reduce((s, c) => s + c.hours, 0)) + ' h</span><span>' + WI("target") + ps.pct + "% " + L("ukończone", "completed") + "</span></div>" +
        '<div class="ch-actions"><a class="btn btn--primary" href="#/lesson/' + nextLesson.id + '">' + (ps.done ? L("Kontynuuj ścieżkę", "Continue path") : L("Zacznij ścieżkę", "Start path")) + " " + WI("arrowRight") + '</a><a class="btn btn--ghost" href="#/courses">' + L("Wszystkie kursy", "All courses") + "</a></div>" +
      "</div>" +
      '<div class="outcomes-grid">' +
        '<div class="outcome">' + WI("check") + "<span>" + ps.done + L(" z ", " of ") + ps.total + L(" lekcji ukończonych", " lessons completed") + "</span></div>" +
        '<div class="outcome">' + WI("check") + "<span>" + L("Następny krok: ", "Next step: ") + tx(nextCourse.title) + "</span></div>" +
      "</div>" +
      '<div class="catalog-section-head" style="margin-top:30px"><span class="pip ' + (path.id === "core" ? "pip--warm" : "") + '"></span><h2>' + L("Kursy w ścieżce", "Courses in this path") + '</h2><span class="line"></span></div>' +
      '<div class="course-grid">' + courses.map((c) => courseCard(c, true)).join("") + "</div>";
  }

  /* ============================================================
     KURS
     ============================================================ */
  function renderCourse(param) {
    const course = courseById[param];
    if (!course) return renderNotFound();
    const stats = courseStats(course);
    const best = state.quizzes[course.id];
    const path = pathById[course.path];
    const nextLesson = course.lessonOrder.filter((l) => !isDone(l.id))[0] || course.lessonOrder[0];
    setCrumbs([{ label: L("Katalog", "Catalog"), href: "#/courses" }, { label: tx(course.title) }]);
    document.title = tx(course.title) + " — SIGNAL";

    viewEl.innerHTML =
      '<div class="course-hero" style="--a:' + course.palette[0] + ";--b:" + course.palette[1] + '">' +
        '<div class="course-status"><div class="cs-num"><strong>' + stats.pct + '%</strong>' + stats.done + " / " + stats.total + " " + L("lekcji", "lessons") + '</div><div class="progress" style="width:120px"><span style="width:' + stats.pct + '%"></span></div></div>' +
        '<div class="ch-eyebrow"><span class="chip">' + tx(path.title) + '</span><span class="chip chip--level">' + esc(levelLabel(course.level)) + '</span><span class="chip">' + lessonsLabel(course.lessonOrder.length) + "</span></div>" +
        "<h1>" + tx(course.title) + "</h1>" +
        "<p>" + tx(course.description) + "</p>" +
        '<div class="ch-meta"><span>' + WI("clock") + " " + course.hours + " h</span><span>" + WI("book") + " " + lessonsLabel(course.lessonOrder.length) + '</span><span>' + WI("spark") + " " + course.lessonOrder.reduce((s, l) => s + l.xp, 0) + ' XP</span></div>' +
        '<div class="ch-actions"><a class="btn btn--primary" href="#/lesson/' + nextLesson.id + '">' + (stats.done === 0 ? L("Zacznij kurs", "Start course") : stats.done === stats.total ? L("Powtórz kurs", "Review course") : L("Kontynuuj kurs", "Continue course")) + " " + WI("arrowRight") + '</a><a class="btn btn--ghost" href="#/quiz/' + course.id + '">' + (best ? L("Popraw quiz", "Retake quiz") : L("Rozwiąż quiz", "Take quiz")) + "</a></div>" +
      "</div>" +

      '<div class="outcomes-grid">' +
        course.outcomes.map((o) => '<div class="outcome">' + WI("check") + "<span>" + tx(o) + "</span></div>").join("") +
      "</div>" +

      '<div class="module-list">' +
        course.modules.map((mod, mi) => (
          '<div class="module">' +
            '<div class="module-head"><span class="mod-num">' + pad2(mi + 1) + '</span><h2>' + tx(mod.title) + '</h2><span class="mod-meta">' + lessonsLabel(mod.lessons.length) + "</span></div>" +
            mod.lessons.map((lesson, li) => {
              const done = isDone(lesson.id);
              const current = state.lastLesson === lesson.id;
              return (
                '<div class="lesson-row ' + (done ? "is-done " : "") + (current ? "is-current" : "") + '">' +
                  '<button class="lesson-check ' + (done ? "is-done" : "") + '" data-action="toggle-lesson" data-lesson="' + lesson.id + '" aria-label="' + (done ? L("Oznacz jako nieukończoną", "Mark as incomplete") : L("Oznacz jako ukończoną", "Mark as complete")) + '">' + WI("check") + "</button>" +
                  '<span class="lr-num">' + pad2(li + 1) + "</span>" +
                  '<a class="lr-title" href="#/lesson/' + lesson.id + '"><strong>' + tx(lesson.title) + "</strong><span>" + tx(lesson.summary) + "</span></a>" +
                  '<span class="lr-time">' + lesson.minutes + " min</span>" +
                  '<a class="lr-play" href="#/lesson/' + lesson.id + '" aria-label="' + L("Otwórz lekcję", "Open lesson") + '">' + WI("play") + "</a>" +
                "</div>"
              );
            }).join("") +
          "</div>"
        )).join("") +
      "</div>" +

      '<div class="quiz-banner">' +
        '<div class="qb-icon">' + WI("target") + "</div>" +
        '<div class="qb-info"><strong>' + tx(course.quiz.title) + "</strong><span>" + questionsLabel(course.quiz.questions.length) + " · " + L("sprawdź, co zostało w głowie", "check what stuck") + (best ? ' · <span class="qb-score">' + L("najlepszy wynik ", "best score ") + best.correct + "/" + best.total + "</span>" : "") + "</span></div>" +
        '<a class="btn btn--ghost btn--sm" href="#/quiz/' + course.id + '">' + (best ? L("Popraw wynik", "Improve score") : L("Zacznij quiz", "Start quiz")) + " " + WI("arrowRight") + "</a>" +
      "</div>";
  }

  /* ============================================================
     LEKCJA
     ============================================================ */
  function renderKeys(combo) {
    return String(combo).split(/\s*\+\s*/).map((part, i) => (
      (i ? '<span class="key-plus">+</span>' : "") + '<span class="kbd kbd--sm">' + esc(part) + "</span>"
    )).join("");
  }

  function callout(kind, icon, title, text) {
    return (
      '<div class="callout callout--' + kind + '"><div class="co-icon">' + WI(icon) + "</div><div>" +
        (title ? '<strong class="co-title">' + title + "</strong>" : "") +
        "<div>" + text + "</div>" +
      "</div></div>"
    );
  }

  function renderBlock(b) {
    switch (b.type) {
      case "lead": return '<p class="lead">' + tx(b.text) + "</p>";
      case "h": return "<h2>" + tx(b.text) + "</h2>";
      case "p": return "<p>" + tx(b.text) + "</p>";
      case "list":
        return '<ul class="clean-list">' + b.items.map((i) => "<li>" + tx(i) + "</li>").join("") + "</ul>";
      case "steps":
        return '<ol class="step-list">' + b.items.map((i) => "<li>" + tx(i) + "</li>").join("") + "</ol>";
      case "tip": return callout("tip", "bulb", tx(b.title) || L("Pro tip", "Pro tip"), tx(b.text));
      case "warn": return callout("warn", "alert", L("Częsty błąd", "Common mistake"), tx(b.text));
      case "note": return callout("note", "info", tx(b.title) || L("Warto wiedzieć", "Good to know"), tx(b.text));
      case "keys":
        return '<div class="shortcut-table">' + b.items.map((item) => (
          '<div class="shortcut-row"><span>' + tx(item[1]) + '</span><div class="keys">' + renderKeys(item[0]) + "</div></div>"
        )).join("") + "</div>";
      case "quote":
        return "<blockquote>" + tx(b.text) + (b.author ? "<cite>" + tx(b.author) + "</cite>" : "") + "</blockquote>";
      case "code":
        return (
          '<figure class="code-block">' +
            '<figcaption><span class="cb-lang">' + esc(b.lang || "C++") + "</span><span class=\"cb-label\">" + esc(tx(b.label) || "") + "</span></figcaption>" +
            "<pre><code>" + esc(b.text) + "</code></pre>" +
          "</figure>"
        );
      case "exercise":
        return (
          '<div class="exercise-box">' +
            '<div class="ex-top"><span class="ex-badge">' + L("Ćwiczenie", "Exercise") + '</span><span class="ex-badge" style="color:var(--warm);border-color:rgba(245,158,74,.3)">Qt Creator</span></div>' +
            "<h3>" + tx(b.title) + "</h3>" +
            "<p>" + tx(b.text) + "</p>" +
            (b.checklist && b.checklist.length ? '<ul class="exercise-list">' + b.checklist.map((c) => '<li><span class="box"></span><span>' + tx(c) + "</span></li>").join("") + "</ul>" : "") +
          "</div>"
        );
      default:
        return "";
    }
  }

  function renderLesson(param) {
    const lesson = lessonById[param];
    if (!lesson) return renderNotFound();
    const course = courseById[lesson.courseId];
    const idx = lesson.globalIndex;
    const ci = course.lessonOrder.map((l) => l.id).indexOf(lesson.id);
    const prev = ci > 0 ? course.lessonOrder[ci - 1] : null;
    const next = ci < course.lessonOrder.length - 1 ? course.lessonOrder[ci + 1] : null;
    const done = isDone(lesson.id);
    const stats = courseStats(course);
    let moduleTitle = null;
    course.modules.forEach((m) => {
      if (m.lessons.some((l) => l.id === lesson.id)) moduleTitle = m.title;
    });

    if (state.lastLesson !== lesson.id) {
      state.lastLesson = lesson.id;
      saveState();
    }

    setCrumbs([
      { label: L("Katalog", "Catalog"), href: "#/courses" },
      { label: tx(course.title), href: "#/course/" + course.id },
      { label: tx(lesson.title) }
    ]);
    document.title = tx(lesson.title) + " — SIGNAL";

    viewEl.innerHTML =
      '<div class="lesson-shell">' +
        '<div class="lesson-main">' +
          '<div class="lesson-crumbs"><a href="#/courses">' + L("Katalog", "Catalog") + '</a><span>/</span><a href="#/course/' + course.id + '">' + tx(course.title) + "</a><span>/</span><span>" + tx(moduleTitle) + "</span></div>" +
          '<div class="lesson-header">' +
            "<h1>" + tx(lesson.title) + "</h1>" +
            '<p class="lesson-sub">' + tx(lesson.summary) + "</p>" +
            '<div class="lesson-meta"><span>' + WI("clock") + lesson.minutes + ' min</span><span>' + WI("spark") + "+" + lesson.xp + ' XP</span><span>' + WI("target") + esc(levelLabel(course.level)) + "</span></div>" +
          "</div>" +
          '<div class="lesson-body">' + lesson.blocks.map(renderBlock).join("") + "</div>" +
          '<div class="lesson-footer">' +
            '<div class="lesson-nav">' +
              (prev ? '<a href="#/lesson/' + prev.id + '">' + WI("arrowLeft") + " " + L("Poprzednia", "Previous") + "</a>" : "") +
              (next ? '<a href="#/lesson/' + next.id + '">' + L("Następna ", "Next ") + WI("arrowRight") + "</a>" : "") +
            "</div>" +
            '<button class="btn btn--primary complete-btn ' + (done ? "is-done" : "") + '" data-action="toggle-lesson" data-lesson="' + lesson.id + '">' + (done ? WI("check") + " " + L("Ukończona", "Completed") : L("Oznacz jako ukończoną", "Mark as complete")) + "</button>" +
          "</div>" +
        "</div>" +

        '<aside class="lesson-aside">' +
          '<div class="aside-card">' +
            '<div class="ac-head"><span>' + L("Kurs", "Course") + '</span><strong>' + stats.done + "/" + stats.total + "</strong></div>" +
            '<div class="aside-lessons">' +
              course.lessonOrder.map((l, i) => (
                '<a class="aside-lesson ' + (l.id === lesson.id ? "is-active " : "") + " " + (isDone(l.id) ? "is-done" : "") + '" href="#/lesson/' + l.id + '">' +
                  '<span class="al-num">' + pad2(i + 1) + '</span><span class="al-dot"></span><span class="al-title">' + tx(l.title) + '</span><span class="al-xp">' + l.minutes + " min</span>" +
                "</a>"
              )).join("") +
            "</div>" +
          "</div>" +
          '<div class="aside-card notes-card">' +
            '<div class="ac-head"><span>' + L("Twoje notatki", "Your notes") + '</span><strong>' + L("lokalnie", "local") + '</strong></div>' +
            '<textarea data-role="notes" placeholder="' + L("Zapisuj skróty, ustawienia, własne wnioski…", "Save shortcuts, settings and your own takeaways…") + '">' + esc(state.notes[lesson.id] || "") + "</textarea>" +
            '<div class="notes-status"><span>' + L("Zapis automatyczny", "Autosave") + '</span><span class="saved" data-role="saved">' + L("Zapisano", "Saved") + "</span></div>" +
          "</div>" +
        "</aside>" +
      "</div>";

    const notes = viewEl.querySelector('[data-role="notes"]');
    if (notes) {
      const saved = viewEl.querySelector('[data-role="saved"]');
      let timer = null;
      notes.addEventListener("input", () => {
        saved.classList.remove("is-visible");
        clearTimeout(timer);
        timer = setTimeout(() => {
          state.notes[lesson.id] = notes.value;
          saveState();
          saved.classList.add("is-visible");
          setTimeout(() => saved.classList.remove("is-visible"), 1600);
        }, 450);
      });
    }

    const asideHead = viewEl.querySelector(".aside-card .ac-head");
    if (asideHead) {
      asideHead.addEventListener("click", () => {
        asideHead.parentElement.classList.toggle("is-open");
      });
    }
  }

  /* ============================================================
     QUIZ
     ============================================================ */
  let lastQuizAttempt = null;

  function quizResultLabel(pct) {
    if (pct === 100) return L("Bezbłędnie. Ten materiał masz w palcach.", "Flawless. You know this material inside out.");
    if (pct >= 75) return L("Dobra robota. Zostało kilka drobnych luk.", "Good work. Just a few small gaps left.");
    if (pct >= 50) return L("Podstawa jest. Wróć do tematów, które sprawiły trudność.", "The basics are there. Revisit the topics that gave you trouble.");
    return L("Spokojnie — to dopiero początek. Przeczytaj lekcje jeszcze raz i spróbuj ponownie.", "Easy — this is just the beginning. Read the lessons again and try once more.");
  }

  function renderQuiz(param) {
    const course = courseById[param];
    if (!course) return renderNotFound();
    const quiz = course.quiz;
    const answered = lastQuizAttempt && lastQuizAttempt.courseId === course.id;
    setCrumbs([
      { label: L("Katalog", "Catalog"), href: "#/courses" },
      { label: tx(course.title), href: "#/course/" + course.id },
      { label: "Quiz" }
    ]);
    document.title = "Quiz — " + tx(course.title) + " — SIGNAL";

    if (answered) {
      const answers = lastQuizAttempt.answers;
      let correct = 0;
      quiz.questions.forEach((q, qi) => { if (answers[qi] === q.answer) correct++; });
      const pct = Math.round((correct / quiz.questions.length) * 100);
      const best = state.quizzes[course.id];

      viewEl.innerHTML =
        '<div class="quiz-shell">' +
          '<div class="lesson-crumbs"><a href="#/course/' + course.id + '">' + tx(course.title) + '</a><span>/</span><span>' + L("Wynik quizu", "Quiz result") + '</span></div>' +
          '<div class="quiz-result">' +
            '<div class="eyebrow" style="justify-content:center;margin-bottom:18px">' + tx(quiz.title) + "</div>" +
            '<div class="qr-score">' + correct + "<span>/" + quiz.questions.length + "</span></div>" +
            "<h2>" + (pct >= 75 ? L("Mocny wynik.", "Strong result.") : pct >= 50 ? L("Jest dobrze.", "Nicely done.") : L("Jeszcze raz.", "One more time.")) + "</h2>" +
            "<p>" + quizResultLabel(pct) + " " + L("Najlepszy wynik: ", "Best score: ") + (best ? best.correct + "/" + best.total : correct + "/" + quiz.questions.length) + " · +" + correct * 15 + " " + L("XP w tej próbie.", "XP in this attempt.") + "</p>" +
            '<div class="qr-actions">' +
              '<button class="btn btn--primary" data-action="quiz-retry">' + L("Spróbuj ponownie", "Try again") + "</button>" +
              '<a class="btn btn--ghost" href="#/course/' + course.id + '">' + L("Wróć do kursu", "Back to course") + "</a>" +
            "</div>" +
          "</div>" +
          '<div style="margin-top:28px"><div class="catalog-section-head"><h2>' + L("Przegląd odpowiedzi", "Answer review") + '</h2><span class="line"></span><span class="n">' + correct + " / " + quiz.questions.length + "</span></div>" +
            quiz.questions.map((q, qi) => {
              const chosen = answers[qi];
              return (
                '<div class="quiz-question">' +
                  '<div class="qq-num">' + L("Pytanie ", "Question ") + pad2(qi + 1) + " · " + (chosen === q.answer ? '<span style="color:var(--mint)">' + L("poprawna", "correct") + '</span>' : '<span style="color:var(--red)">' + L("błędna", "incorrect") + '</span>') + "</div>" +
                  "<h2>" + tx(q.q) + "</h2>" +
                  '<div class="quiz-options">' +
                    q.options.map((opt, oi) => {
                      let cls = "";
                      if (oi === q.answer) cls = "is-correct";
                      else if (oi === chosen) cls = "is-wrong";
                      return '<div class="quiz-option ' + cls + '"><span class="qo-mark">' + String.fromCharCode(65 + oi) + "</span><span>" + tx(opt) + "</span></div>";
                    }).join("") +
                  "</div>" +
                  '<div class="quiz-explain"><strong>' + L("Dlaczego:", "Why:") + '</strong> ' + tx(q.explain) + "</div>" +
                "</div>"
              );
            }).join("") +
          "</div>" +
        "</div>";
      return;
    }

    viewEl.innerHTML =
      '<div class="quiz-shell">' +
        '<div class="lesson-crumbs"><a href="#/course/' + course.id + '">' + tx(course.title) + '</a><span>/</span><span>Quiz</span></div>' +
        '<div class="page-head" style="margin-bottom:20px">' +
          '<div><div class="eyebrow" style="margin-bottom:12px">' + L("Sprawdzenie wiedzy", "Knowledge check") + '</div>' +
          "<h1>" + tx(quiz.title) + "</h1>" +
          "<p>" + questionsLabel(quiz.questions.length) + " · " + L("jedna poprawna odpowiedź · bez limitu czasu. Możesz wracać do quizu wielokrotnie.", "one correct answer · no time limit. You can retake the quiz as often as you like.") + "</p></div>" +
        "</div>" +
        '<div class="quiz-progress-bar"><span data-role="qbar" style="width:0%"></span></div>' +
        '<form id="quizForm" data-course="' + course.id + '">' +
          quiz.questions.map((q, qi) => (
            '<div class="quiz-question">' +
              '<div class="qq-num">' + L("Pytanie ", "Question ") + pad2(qi + 1) + L(" z ", " of ") + pad2(quiz.questions.length) + "</div>" +
              "<h2>" + tx(q.q) + "</h2>" +
              '<div class="quiz-options">' +
                q.options.map((opt, oi) => (
                  '<label class="quiz-option"><input type="radio" name="q' + qi + '" value="' + oi + '"><span class="qo-mark">' + String.fromCharCode(65 + oi) + "</span><span>" + tx(opt) + "</span></label>"
                )).join("") +
              "</div>" +
            "</div>"
          )).join("") +
          '<div class="quiz-actions">' +
            '<span class="qa-count" data-role="qcount">0 / ' + quiz.questions.length + " " + L("odpowiedzi", "answered") + "</span>" +
            '<button type="submit" class="btn btn--primary">' + L("Sprawdź odpowiedzi ", "Check answers ") + WI("arrowRight") + "</button>" +
          "</div>" +
        "</form>" +
      "</div>";

    const form = document.getElementById("quizForm");
    const bar = viewEl.querySelector('[data-role="qbar"]');
    const count = viewEl.querySelector('[data-role="qcount"]');
    form.addEventListener("change", () => {
      const n = quiz.questions.filter((_, i) => form.querySelector('input[name="q' + i + '"]:checked')).length;
      bar.style.width = Math.round((n / quiz.questions.length) * 100) + "%";
      count.textContent = n + " / " + quiz.questions.length + " " + L("odpowiedzi", "answered");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const answers = quiz.questions.map((_, i) => {
        const v = fd.get("q" + i);
        return v === null ? null : Number(v);
      });
      const missing = answers.indexOf(null);
      if (missing !== -1) {
        toast(L("Odpowiedz na wszystkie pytania.", "Answer every question."));
        const target = form.querySelectorAll(".quiz-question")[missing];
        if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      let correct = 0;
      answers.forEach((a, i) => { if (a === quiz.questions[i].answer) correct++; });
      const beforeAch = unlockedSet();
      const beforeLvl = levelInfo(computeXP()).index;
      const prev = state.quizzes[course.id] || { correct: 0, total: quiz.questions.length, attempts: 0 };
      state.quizzes[course.id] = {
        correct: Math.max(prev.correct || 0, correct),
        total: quiz.questions.length,
        date: dateKey(new Date()),
        attempts: (prev.attempts || 0) + 1
      };
      markToday();
      saveState();
      updateChrome();
      celebrate(beforeAch, beforeLvl);
      toast(L("Quiz ukończony · ", "Quiz completed · ") + correct + "/" + quiz.questions.length + " · +" + correct * 15 + " XP");
      lastQuizAttempt = { courseId: course.id, answers: answers };
      renderQuiz(course.id);
      window.scrollTo(0, 0);
    });
  }

  /* ============================================================
     ŚCIĄGAWKA
     ============================================================ */
  function renderCheatsheet() {
    setCrumbs([{ label: L("Ściągawka", "Cheat sheet") }]);
    viewEl.innerHTML =
      '<div class="page-head">' +
        '<div><div class="eyebrow" style="margin-bottom:14px">' + L("Referencja", "Reference") + '</div>' +
        "<h1>" + L("Ściągawka <em>Qt.</em>", "Qt <em>cheat sheet.</em>") + "</h1>" +
        "<p>" + L("Najważniejsze mechanizmy Qt w jednym miejscu: cykl życia aplikacji, sygnały i sloty, model/view, QML i debugowanie. To materiał do czytania i notowania — kod uruchamiasz we własnym Qt Creator.", "The most important Qt mechanisms in one place: application lifecycle, signals and slots, model/view, QML and debugging. Read it and take notes — you run the code in your own Qt Creator.") + "</p></div>" +
      "</div>" +

      '<div class="cheat-grid">' +
        '<div class="panel">' +
          '<div class="panel-head"><h2>' + L("Cykl życia aplikacji", "Application lifecycle") + '</h2><span class="panel-link">' + L("kolejność", "order") + '</span></div>' +
          '<div class="panel-body"><ol class="step-list">' +
            "<li><strong>QApplication</strong> — " + L("tworzy kontekst GUI, fonty, styl i kolejkę zdarzeń.", "creates the GUI context, fonts, style and event queue.") + "</li>" +
            "<li><strong>" + L("Obiekt główny", "Root object") + "</strong> — " + L("okno, model lub kontroler z hierarchią rodzic–dziecko.", "a window, model or controller with a parent–child hierarchy.") + "</li>" +
            "<li><strong>exec()</strong> — " + L("uruchamia pętlę zdarzeń i nie wraca, dopóki aplikacja działa.", "starts the event loop and does not return while the application runs.") + "</li>" +
            "<li><strong>" + L("Zdarzenia", "Events") + "</strong> — " + L("wejście, timery, sieć i sygnały trafiają do pętli.", "input, timers, networking and signals all enter the loop.") + "</li>" +
            "<li><strong>quit()</strong> — " + L("kończy pętlę; stos niszczy obiekty w odwrotnej kolejności.", "ends the loop; the stack destroys objects in reverse order.") + "</li>" +
          "</ol></div>" +
        "</div>" +

        '<div class="panel">' +
          '<div class="panel-head"><h2>' + L("Sygnały i sloty", "Signals and slots") + '</h2><span class="panel-link">connect</span></div>' +
          '<div class="panel-body"><div class="shortcut-table">' +
            '<div class="shortcut-row"><span>pointer-to-member</span><div class="keys">' + L("sprawdzane w kompilacji", "checked at compile time") + '</div></div>' +
            '<div class="shortcut-row"><span>lambda + context</span><div class="keys">' + L("właściciel połączenia", "connection owner") + '</div></div>' +
            '<div class="shortcut-row"><span>Qt::QueuedConnection</span><div class="keys">' + L("inny wątek", "another thread") + '</div></div>' +
            '<div class="shortcut-row"><span>Qt::UniqueConnection</span><div class="keys">' + L("bez duplikatów", "no duplicates") + '</div></div>' +
            '<div class="shortcut-row"><span>QSignalBlocker</span><div class="keys">' + L("cisza na czas zmiany", "silence while changing") + '</div></div>' +
            '<div class="shortcut-row"><span>disconnect()</span><div class="keys">' + L("koniec relacji", "end of the connection") + '</div></div>' +
          "</div></div>" +
        "</div>" +

        '<div class="panel">' +
          '<div class="panel-head"><h2>' + L("Klasy, które warto znać", "Classes worth knowing") + '</h2><span class="panel-link">Qt 6</span></div>' +
          '<div class="panel-body"><ul class="clean-list">' +
            "<li><code>QObject</code> — " + L("tożsamość, hierarchia, sygnały i własności.", "identity, hierarchy, signals and properties.") + "</li>" +
            "<li><code>QWidget</code> — " + L("klasyczny interfejs oparty na zdarzeniach i paintEvent.", "the classic event-driven interface and paintEvent.") + "</li>" +
            "<li><code>QAbstractItemModel</code> — " + L("most między danymi a widokiem.", "the bridge between data and view.") + "</li>" +
            "<li><code>QThread</code> — " + L("wątek z własną pętlą zdarzeń i affinity obiektów.", "a thread with its own event loop and object affinity.") + "</li>" +
            "<li><code>QNetworkAccessManager</code> — " + L("asynchroniczne żądania HTTP.", "asynchronous HTTP requests.") + "</li>" +
            "<li><code>QQmlApplicationEngine</code> — " + L("uruchamia scenę QML i ładuje typy C++.", "loads the QML scene and exposes C++ types.") + "</li>" +
          "</ul></div>" +
        "</div>" +

        '<div class="panel">' +
          '<div class="panel-head"><h2>' + L("QML w skrócie", "QML in brief") + '</h2><span class="panel-link">' + L("deklaratywnie", "declaratively") + '</span></div>' +
          '<div class="panel-body"><ul class="clean-list">' +
            "<li><code>property</code> — " + L("stan; zmiana uruchamia bindingi zależne od niego.", "state; changing it re-evaluates dependent bindings.") + "</li>" +
            "<li><code>anchors</code> — " + L("relacje geometrii między elementami.", "geometry relationships between items.") + "</li>" +
            "<li><code>states</code> / <code>transitions</code> — " + L("warianty wyglądu i animacje.", "visual variants and animations.") + "</li>" +
            "<li><code>ListView</code> — " + L("wirtualizowana lista z delegatami.", "a virtualised list with delegates.") + "</li>" +
            "<li><code>Loader</code> — " + L("leniwe ładowanie ciężkich komponentów.", "lazy loading for heavy components.") + "</li>" +
            "<li><code>QML_ELEMENT</code> — " + L("rejestracja typu C++ w systemie typów QML.", "registers a C++ type in the QML type system.") + "</li>" +
          "</ul></div>" +
        "</div>" +

        '<div class="panel">' +
          '<div class="panel-head"><h2>' + L("Debug checklist", "Debug checklist") + '</h2><span class="panel-link">' + L("zanim zgadniesz", "before you guess") + '</span></div>' +
          '<div class="panel-body"><ul class="clean-list">' +
            "<li>" + L("Sprawdź, czy obiekt ma rodzica i kto go zniszczy.", "Check whether the object has a parent and who will destroy it.") + "</li>" +
            "<li>" + L("Ustaw <code>QT_LOGGING_RULES</code> i kategorie <code>qCDebug</code>.", "Set <code>QT_LOGGING_RULES</code> and <code>qCDebug</code> categories.") + "</li>" +
            "<li>" + L("Uruchom z <code>QT_FATAL_WARNINGS=1</code>, żeby ostrzeżenia nie umknęły.", "Run with <code>QT_FATAL_WARNINGS=1</code> so warnings cannot slip past.") + "</li>" +
            "<li>" + L("Sprawdź wątki: dostęp do GUI tylko z wątku głównego.", "Check threads: only the main thread may touch the GUI.") + "</li>" +
            "<li>" + L("W QML unikaj bindingów tworzących pętle zależności.", "In QML, avoid bindings that create dependency loops.") + "</li>" +
            "<li>" + L("Profiluj, zanim zoptymalizujesz — zgadnięcie prawie zawsze myli.", "Profile before optimizing — guessing is almost always wrong.") + "</li>" +
          "</ul></div>" +
        "</div>" +

        '<div class="panel">' +
          '<div class="panel-head"><h2>' + L("Słownik", "Glossary") + '</h2><span class="panel-link">' + L("pojęcia", "terms") + '</span></div>' +
          '<div class="panel-body"><ul class="clean-list">' +
            "<li><strong>MOC</strong> — " + L("generator kodu dla klas z <code>Q_OBJECT</code>.", "the code generator for classes with <code>Q_OBJECT</code>.") + "</li>" +
            "<li><strong>Event loop</strong> — " + L("pętla odbierająca i rozdzielająca zdarzenia.", "the loop that receives and dispatches events.") + "</li>" +
            "<li><strong>Affinity</strong> — " + L("przypisanie obiektu do wątku i jego pętli.", "the thread and event loop an object belongs to.") + "</li>" +
            "<li><strong>Model/view</strong> — " + L("rozdział danych, prezentacji i edycji.", "separation of data, presentation and editing.") + "</li>" +
            "<li><strong>Binding</strong> — " + L("zależność QML, która sama się przelicza.", "a QML dependency that re-evaluates itself.") + "</li>" +
            "<li><strong>Scene graph</strong> — " + L("drzewo renderowania Qt Quick.", "the Qt Quick rendering tree.") + "</li>" +
          "</ul></div>" +
        "</div>" +
      "</div>";
  }

  /* ============================================================
     ODZNAKI
     ============================================================ */
  function renderBadges() {
    setCrumbs([{ label: L("Odznaki", "Badges") }]);
    const xp = computeXP();
    const lvl = levelInfo(xp);
    const unlocked = D.achievements.filter((a) => isUnlocked(a));

    viewEl.innerHTML =
      '<div class="page-head">' +
        '<div><div class="eyebrow" style="margin-bottom:14px">' + L("Postęp", "Progress") + '</div>' +
        "<h1>" + L("Odznaki i <em>poziomy.</em>", "Badges and <em>levels.</em>") + "</h1>" +
        "<p>" + L("Postęp zapisuje się lokalnie w przeglądarce. Wracasz w każdej chwili — na tym samym urządzeniu.", "Progress is saved locally in your browser. Come back whenever you like — on the same device.") + "</p></div>" +
        '<div class="head-actions"><span class="chip">' + unlocked.length + " / " + D.achievements.length + " " + L("odznak", "badges") + "</span></div>" +
      "</div>" +

      '<div class="panel" style="margin-bottom:22px">' +
        '<div class="panel-head"><h2>' + L("Drabinka poziomów", "Level ladder") + '</h2><span class="panel-link">' + xp + " XP</span></div>" +
        '<div class="panel-body"><div class="level-ladder">' +
          LEVELS.map((l, i) => {
            const reached = xp >= l.min;
            return (
              '<div class="ladder-item ' + (i === lvl.index ? "is-current" : "") + " " + (reached ? "is-reached" : "") + '">' +
                '<span class="ladder-dot">' + (reached ? WI("check") : pad2(i + 1)) + "</span>" +
                '<span class="ladder-name">' + (LANG === "en" ? l.en : l.pl) + "</span>" +
                '<span class="ladder-xp">' + l.min + " XP</span>" +
              "</div>"
            );
          }).join("") +
        "</div></div>" +
      "</div>" +

      '<div class="badge-grid">' +
        D.achievements.map((a) => {
          const open = isUnlocked(a);
          return (
            '<div class="badge-card ' + (open ? "is-unlocked" : "is-locked") + '">' +
              '<div class="badge-icon">' + WI(open ? a.icon : "lock") + "</div>" +
              "<h3>" + tx(a.title) + "</h3>" +
              "<p>" + tx(a.desc) + "</p>" +
              '<div class="badge-state">' + (open ? WI("check") + " " + L("Zdobyta", "Earned") : L("Do zdobycia", "Not earned yet")) + "</div>" +
            "</div>"
          );
        }).join("") +
      "</div>";
  }

  /* ============================================================
     ROUTER
     ============================================================ */
  function renderNotFound() {
    setCrumbs([{ label: L("Nie znaleziono", "Not found") }]);
    viewEl.innerHTML =
      '<div class="empty-state" style="margin-top:60px">' + WI("compass") +
        "<h3>" + L("Ten plik jeszcze nie istnieje", "This page does not exist yet") + "</h3><p>" + L("Wygląda na to, że adres prowadzi donikąd. Wróć do panelu nauki.", "Looks like this address leads nowhere. Head back to the learning panel.") + "</p>" +
        '<a class="btn btn--primary" href="#/dashboard">' + L("Wróć do dashboardu", "Back to dashboard") + "</a>" +
      "</div>";
  }

  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    return { view: parts[0] || "dashboard", param: parts[1] || "" };
  }

  function render(preserveScroll) {
    if (!viewEl) return;
    const y = window.scrollY;
    const route = parseRoute();
    if (route.view !== "quiz") lastQuizAttempt = null;
    appEl.classList.remove("is-menu-open");
    window.scrollTo(0, 0);

    switch (route.view) {
      case "dashboard": renderDashboard(); break;
      case "courses": renderCatalog(); break;
      case "path": renderPath(route.param); break;
      case "course": renderCourse(route.param); break;
      case "lesson": renderLesson(route.param); break;
      case "quiz": renderQuiz(route.param); break;
      case "cheatsheet": renderCheatsheet(); break;
      case "badges": renderBadges(); break;
      default: renderNotFound();
    }

    const sectionMap = {
      dashboard: "dashboard", courses: "courses", course: "courses", lesson: "courses",
      quiz: "courses", path: "courses", cheatsheet: "cheatsheet", badges: "badges"
    };
    setActiveNav(sectionMap[route.view] || "dashboard");
    updateChrome();

    const staticTitles = {
      dashboard: L("Panel nauki — SIGNAL", "Learning panel — SIGNAL"),
      courses: L("Katalog kursów — SIGNAL", "Course catalog — SIGNAL"),
      cheatsheet: L("Ściągawka — SIGNAL", "Cheat sheet — SIGNAL"),
      badges: L("Odznaki — SIGNAL", "Badges — SIGNAL")
    };
    if (staticTitles[route.view]) {
      document.title = staticTitles[route.view];
    } else if (route.view === "path") {
      const path = pathById[route.param];
      document.title = path ? tx(path.title) + L(" — ścieżka — SIGNAL", " — path — SIGNAL") : L("Nie znaleziono — SIGNAL", "Not found — SIGNAL");
    } else if (!/^(course|lesson|quiz)$/.test(route.view)) {
      document.title = L("Nie znaleziono — SIGNAL", "Not found — SIGNAL");
    }

    if (preserveScroll) {
      window.scrollTo(0, y);
    } else {
      window.scrollTo(0, 0);
    }
  }

  /* ============================================================
     AKCJE
     ============================================================ */
  function toggleLessonCompletion(id) {
    const lesson = lessonById[id];
    if (!lesson) return;
    const beforeAch = unlockedSet();
    const beforeLvl = levelInfo(computeXP()).index;
    const course = courseById[lesson.courseId];
    const idx = state.completed.indexOf(id);
    const nowDone = idx === -1;
    if (nowDone) {
      state.completed.push(id);
      markToday();
    } else {
      state.completed.splice(idx, 1);
    }
    saveState();
    toast(nowDone
      ? "+" + lesson.xp + " XP · " + L("Ukończono: ", "Completed: ") + "<strong>" + esc(tx(lesson.title)) + "</strong>"
      : L("Cofnięto ukończenie lekcji", "Lesson marked as incomplete"));
    if (nowDone && courseStats(course).done === course.lessonOrder.length) {
      setTimeout(() => toast(L("Kurs ukończony: ", "Course completed: ") + "<strong>" + esc(tx(course.title)) + "</strong>"), 520);
    }
    updateChrome();
    celebrate(beforeAch, beforeLvl);
    render(true);
  }

  document.addEventListener("click", (e) => {
    const langBtn = e.target.closest('[data-action="set-lang"]');
    if (langBtn) {
      e.preventDefault();
      setLang(langBtn.dataset.lang);
      return;
    }
    const menuBtn = e.target.closest('[data-action="menu"]');
    if (menuBtn) {
      appEl.classList.toggle("is-menu-open");
      return;
    }
    if (e.target.closest(".app-overlay")) {
      appEl.classList.remove("is-menu-open");
      return;
    }
    const toggle = e.target.closest('[data-action="toggle-lesson"]');
    if (toggle) {
      e.preventDefault();
      toggleLessonCompletion(toggle.dataset.lesson);
      return;
    }
    if (e.target.closest('[data-action="quiz-retry"]')) {
      lastQuizAttempt = null;
      render();
      return;
    }
    if (e.target.closest('[data-action="clear-filters"]')) {
      catalogState.path = "all";
      catalogState.level = "all";
      catalogState.q = "";
      render();
      return;
    }
    if (e.target.closest('[data-action="open-search"]')) {
      openPalette();
      return;
    }
    if (e.target.closest(".sidebar a")) {
      appEl.classList.remove("is-menu-open");
    }
    if (e.target.closest('[data-action="close-search"]') || e.target === paletteEl) {
      closePalette();
    }
  });

  /* ============================================================
     PALETA WYSZUKIWANIA
     ============================================================ */
  const paletteEl = document.getElementById("palette");
  const paletteInput = document.getElementById("paletteInput");
  const paletteResults = document.getElementById("paletteResults");
  let paletteItems = [];
  let paletteIndex = 0;

  function buildPalette(query) {
    const q = norm(query.trim());
    const items = [];
    D.courses.forEach((c) => {
      const hay = norm(tx(c.title) + " " + tx(c.subtitle) + " " + levelLabel(c.level));
      if (!q || hay.indexOf(q) !== -1) {
        items.push({ kind: L("Kurs", "Course"), label: tx(c.title), meta: levelLabel(c.level) + " · " + lessonsLabel(c.lessonOrder.length), href: "#/course/" + c.id, icon: "book" });
      }
    });
    allLessons.forEach((l) => {
      const course = courseById[l.courseId];
      const hay = norm(tx(l.title) + " " + tx(l.summary) + " " + tx(course.title));
      if (!q || hay.indexOf(q) !== -1) {
        items.push({ kind: L("Lekcja", "Lesson"), label: tx(l.title), meta: tx(course.title) + " · " + l.minutes + " min", href: "#/lesson/" + l.id, icon: "play" });
      }
    });
    return items.slice(0, 18);
  }

  function renderPalette(query) {
    paletteItems = buildPalette(query);
    paletteIndex = 0;
    if (!paletteItems.length) {
      paletteResults.innerHTML = '<div class="palette-empty">' + L("Brak wyników. Spróbuj „sygnały”, „model/view” albo „QML”.", "No results. Try “signals”, “model/view” or “QML”.") + "</div>";
      return;
    }
    paletteResults.innerHTML = paletteItems.map((item, i) => (
      '<a class="palette-item ' + (i === 0 ? "is-selected" : "") + '" data-palette-index="' + i + '" href="' + item.href + '">' +
        '<span class="pi-icon">' + WI(item.icon) + "</span>" +
        "<span>" + item.label + "</span>" +
        '<span class="pi-meta">' + item.kind + " · " + item.meta + "</span>" +
      "</a>"
    )).join("");
  }

  function setPaletteSelection(index) {
    const items = $$(".palette-item", paletteResults);
    if (!items.length) return;
    paletteIndex = (index + items.length) % items.length;
    items.forEach((el, i) => el.classList.toggle("is-selected", i === paletteIndex));
    items[paletteIndex].scrollIntoView({ block: "nearest" });
  }

  function openPalette() {
    if (!paletteEl) return;
    paletteEl.classList.add("is-open");
    paletteInput.value = "";
    renderPalette("");
    setTimeout(() => paletteInput.focus(), 30);
  }

  function closePalette() {
    if (!paletteEl) return;
    paletteEl.classList.remove("is-open");
  }

  if (paletteInput) {
    paletteInput.addEventListener("input", () => renderPalette(paletteInput.value));
    paletteInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setPaletteSelection(paletteIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setPaletteSelection(paletteIndex - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (paletteItems[paletteIndex]) {
          location.hash = paletteItems[paletteIndex].href.replace(/^#/, "");
          closePalette();
        }
      }
    });
  }

  if (paletteResults) {
    paletteResults.addEventListener("click", (e) => {
      if (e.target.closest(".palette-item")) closePalette();
    });
  }

  document.addEventListener("keydown", (e) => {
    const tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
    const typing = tag === "input" || tag === "textarea" || tag === "select";
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (paletteEl.classList.contains("is-open")) closePalette();
      else openPalette();
      return;
    }
    if (e.key === "/" && !typing && !paletteEl.classList.contains("is-open")) {
      e.preventDefault();
      openPalette();
      return;
    }
    if (e.key === "Escape") {
      closePalette();
      appEl.classList.remove("is-menu-open");
    }
  });

  /* ============================================================
     START
     ============================================================ */
  $$("[data-icon]").forEach((el) => { el.innerHTML = WI(el.dataset.icon); });
  applyChromeLang();
  if (!location.hash) {
    try { history.replaceState(null, "", "#/dashboard"); } catch (err) { location.hash = "#/dashboard"; }
  }
  window.addEventListener("hashchange", () => render());
  render();

})();
