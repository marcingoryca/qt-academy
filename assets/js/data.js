/* ============================================================
   SIGNAL — dane platformy (Qt) / platform data (Qt)
   Każdy tekst jest parą { pl, en }. / Every text is a { pl, en } pair.
   ============================================================ */
window.QT_DATA = {
  paths: [
    {
      id: "core",
      label: { pl: "Ścieżka 01", en: "Path 01" },
      title: { pl: "Qt — fundamenty", en: "Qt — foundations" },
      accent: "green",
      description: {
        pl: "Zacznij od modelu obiektowego Qt: QObject, pętla zdarzeń, sygnały i sloty, widgety, model/view oraz QML. Fundamenty, na których opiera się każda poważna aplikacja.",
        en: "Start with Qt's object model: QObject, the event loop, signals and slots, widgets, model/view and QML. The foundations every serious application is built on."
      },
      courses: ["fundamenty", "sygnaly", "widzety", "modele", "qml"]
    },
    {
      id: "advanced",
      label: { pl: "Ścieżka 02", en: "Path 02" },
      title: { pl: "Qt — poziom ninja", en: "Qt — ninja level" },
      accent: "teal",
      description: {
        pl: "Wątki, sieć, architektura, wydajność i dostarczanie aplikacji. Materiał dla osób, które chcą świadomie projektować duże aplikacje, a nie tylko sklejać okna.",
        en: "Threads, networking, architecture, performance and application delivery. For people who want to design large applications deliberately, not just glue windows together."
      },
      courses: ["watki", "siec", "architektura", "wydajnosc", "ninja"]
    }
  ],
  courses: [],
  achievements: [
    { id: "first-step", title: { pl: "Pierwszy krok", en: "First step" }, desc: { pl: "Ukończ swoją pierwszą lekcję.", en: "Complete your first lesson." }, icon: "spark" },
    { id: "warm-up", title: { pl: "Rozgrzewka", en: "Warm-up" }, desc: { pl: "Ukończ 5 lekcji.", en: "Complete 5 lessons." }, icon: "zap" },
    { id: "half-way", title: { pl: "Połowa drogi", en: "Halfway" }, desc: { pl: "Ukończ 20 lekcji.", en: "Complete 20 lessons." }, icon: "target" },
    { id: "course-clear", title: { pl: "Zaliczone", en: "Course clear" }, desc: { pl: "Ukończ cały dowolny kurs.", en: "Complete any full course." }, icon: "award" },
    { id: "perfect", title: { pl: "Bezbłędnie", en: "Flawless" }, desc: { pl: "Zdobądź 100% w quizie.", en: "Score 100% on a quiz." }, icon: "star" },
    { id: "signals", title: { pl: "Sygnał nadany", en: "Signal sent" }, desc: { pl: "Ukończ kurs sygnałów i slotów.", en: "Complete the signals and slots course." }, icon: "zap" },
    { id: "modelview", title: { pl: "Model obywatelski", en: "Model citizen" }, desc: { pl: "Ukończ kurs model/view.", en: "Complete the model/view course." }, icon: "grid" },
    { id: "qml", title: { pl: "Deklaratywnie", en: "Declarative" }, desc: { pl: "Ukończ kurs QML i Qt Quick.", en: "Complete the QML and Qt Quick course." }, icon: "layers" },
    { id: "threads", title: { pl: "Wielowątkowy", en: "Multithreaded" }, desc: { pl: "Ukończ kurs wątków i współbieżności.", en: "Complete the threads and concurrency course." }, icon: "refresh" },
    { id: "performance", title: { pl: "Szybki jak ninja", en: "Quick as a ninja" }, desc: { pl: "Ukończ kurs wydajności i diagnostyki.", en: "Complete the performance and diagnostics course." }, icon: "zap" },
    { id: "ninja", title: { pl: "Qt Ninja", en: "Qt Ninja" }, desc: { pl: "Ukończ kurs poziomu ninja.", en: "Complete the ninja-level course." }, icon: "trophy" },
    { id: "streak", title: { pl: "Rytm", en: "Rhythm" }, desc: { pl: "Ucz się 3 dni z rzędu.", en: "Study 3 days in a row." }, icon: "flame" },
    { id: "collector", title: { pl: "Kolekcjoner", en: "Collector" }, desc: { pl: "Ukończ dwa kursy.", en: "Complete two courses." }, icon: "layers" },
    { id: "master", title: { pl: "Mistrz Qt", en: "Qt master" }, desc: { pl: "Ukończ wszystkie lekcje na platformie.", en: "Complete every lesson on the platform." }, icon: "trophy" }
  ]
};

(function () {
  const D = window.QT_DATA;

  /* b(pl, en) — jeden tekst w dwóch językach / one text in two languages */
  const b = (pl, en) => ({ pl, en });

  /* Przyjmuje gotową parę {pl,en} albo osobne teksty. / Accepts a {pl,en} pair or separate strings. */
  const pair = (pl, en) => {
    if (pl && typeof pl === "object" && !Array.isArray(pl) && typeof pl.pl === "string" && typeof pl.en === "string") return pl;
    if (en !== undefined) return { pl, en };
    return { pl: pl == null ? "" : String(pl), en: pl == null ? "" : String(pl) };
  };

  const p = (pl, en) => ({ type: "p", text: pair(pl, en) });
  const h = (pl, en) => ({ type: "h", text: pair(pl, en) });
  const lead = (pl, en) => ({ type: "lead", text: pair(pl, en) });
  const list = (...items) => ({ type: "list", items: items.map((item) => pair(item)) });
  const steps = (...items) => ({ type: "steps", items: items.map((item) => pair(item)) });
  const tip = (title, text) => ({ type: "tip", title: pair(title), text: pair(text) });
  const warn = (text) => ({ type: "warn", text: pair(text) });
  const note = (title, text) => ({ type: "note", title: pair(title), text: pair(text) });
  const keys = (...items) => ({
    type: "keys",
    items: items.map((item) => (Array.isArray(item) ? [item[0], pair(item[1])] : item))
  });
  const quote = (text, author) => ({ type: "quote", text: pair(text), author: author == null ? null : pair(author) });
  const code = (lang, label, text) => ({ type: "code", lang, label: pair(label), text });
  const task = (title, text, ...checklist) => ({
    type: "exercise",
    title: pair(title),
    text: pair(text),
    checklist: checklist.map((item) => pair(item))
  });

  /* l(id, title, minutes, xp, summary, blocks) */
  const l = (id, title, minutes, xp, summary, blocks) => ({
    id,
    title: pair(title),
    minutes,
    xp,
    summary: pair(summary),
    blocks
  });

  const LEVEL_KEYS = {
    "Podstawy": "basics",
    "Podstawy+": "basics-plus",
    "Średni": "intermediate",
    "Zaawansowany": "advanced",
    basics: "basics",
    "basics-plus": "basics-plus",
    intermediate: "intermediate",
    advanced: "advanced"
  };

  const normalizeLevel = (level) => {
    if (level && typeof level === "object") return LEVEL_KEYS[level.pl] || "basics";
    return LEVEL_KEYS[level] || level || "basics";
  };

  const c = (course) => {
    course.title = pair(course.title);
    course.subtitle = pair(course.subtitle);
    course.description = pair(course.description);
    course.level = normalizeLevel(course.level);
    course.outcomes = (course.outcomes || []).map((item) => pair(item));
    course.modules = (course.modules || []).map((mod) => ({
      title: pair(mod.title),
      lessons: mod.lessons || []
    }));
    if (course.quiz) {
      course.quiz.title = pair(course.quiz.title);
      course.quiz.questions = (course.quiz.questions || []).map((q) => ({
        q: pair(q.q),
        options: (q.options || []).map((opt) => pair(opt)),
        answer: q.answer,
        explain: pair(q.explain)
      }));
    }
    course.lessonOrder = [];
    D.paths.forEach((path) => { if (path.courses.indexOf(course.id) !== -1) course.path = path.id; });
    course.modules.forEach((m) => m.lessons.forEach((lesson) => course.lessonOrder.push(lesson)));
    D.courses.push(course);
  };

  const plPlural = (n, one, few, many) => {
    const abs = Math.abs(n);
    if (abs === 1) return one;
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return few;
    return many;
  };

  const langOf = (lg) => ((lg || window.QT_LANG || "pl") === "en" ? "en" : "pl");

  const lessonsLabel = (n, lg) => {
    if (langOf(lg) === "en") return n + (n === 1 ? " lesson" : " lessons");
    return n + " " + plPlural(n, "lekcja", "lekcje", "lekcji");
  };
  const coursesLabel = (n, lg) => {
    if (langOf(lg) === "en") return n + (n === 1 ? " course" : " courses");
    return n + " " + plPlural(n, "kurs", "kursy", "kursów");
  };
  const questionsLabel = (n, lg) => {
    if (langOf(lg) === "en") return n + (n === 1 ? " question" : " questions");
    return n + " " + plPlural(n, "pytanie", "pytania", "pytań");
  };

  window.VD = {
    b, pair, p, h, lead, list, steps, tip, warn, note, keys, quote, code, task, exercise: task, l, c,
    pl: plPlural, lessonsLabel, coursesLabel, questionsLabel
  };
})();
