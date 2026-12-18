/* ============================================================
   SIGNAL — dane platformy (Qt)
   ============================================================ */
window.QT_DATA = {
  paths: [
    {
      id: "core",
      label: "Ścieżka 01",
      title: "Qt — fundamenty",
      accent: "green",
      description: "Zacznij od modelu obiektowego Qt: QObject, pętla zdarzeń, sygnały i sloty, widgety, model/view oraz QML. Fundamenty, na których opiera się każda poważna aplikacja.",
      courses: ["fundamenty", "sygnaly", "widzety", "modele", "qml"]
    },
    {
      id: "advanced",
      label: "Ścieżka 02",
      title: "Qt — poziom ninja",
      accent: "teal",
      description: "Wątki, sieć, architektura, wydajność i dostarczanie aplikacji. Materiał dla osób, które chcą świadomie projektować duże aplikacje, a nie tylko sklejać okna.",
      courses: ["watki", "siec", "architektura", "wydajnosc", "ninja"]
    }
  ],
  courses: [],
  achievements: [
    { id: "first-step", title: "Pierwszy krok", desc: "Ukończ swoją pierwszą lekcję.", icon: "spark" },
    { id: "warm-up", title: "Rozgrzewka", desc: "Ukończ 5 lekcji.", icon: "zap" },
    { id: "half-way", title: "Połowa drogi", desc: "Ukończ 20 lekcji.", icon: "target" },
    { id: "course-clear", title: "Zaliczone", desc: "Ukończ cały dowolny kurs.", icon: "award" },
    { id: "perfect", title: "Bezbłędnie", desc: "Zdobądź 100% w quizie.", icon: "star" },
    { id: "signals", title: "Sygnał nadany", desc: "Ukończ kurs sygnałów i slotów.", icon: "zap" },
    { id: "modelview", title: "Model obywatelski", desc: "Ukończ kurs model/view.", icon: "grid" },
    { id: "qml", title: "Deklaratywnie", desc: "Ukończ kurs QML i Qt Quick.", icon: "layers" },
    { id: "threads", title: "Wielowątkowy", desc: "Ukończ kurs wątków i współbieżności.", icon: "refresh" },
    { id: "performance", title: "Szybki jak ninja", desc: "Ukończ kurs wydajności i diagnostyki.", icon: "zap" },
    { id: "ninja", title: "Qt Ninja", desc: "Ukończ kurs poziomu ninja.", icon: "trophy" },
    { id: "streak", title: "Rytm", desc: "Ucz się 3 dni z rzędu.", icon: "flame" },
    { id: "collector", title: "Kolekcjoner", desc: "Ukończ dwa kursy.", icon: "layers" },
    { id: "master", title: "Mistrz Qt", desc: "Ukończ wszystkie lekcje na platformie.", icon: "trophy" }
  ]
};

(function () {
  const D = window.QT_DATA;
  const p = (text) => ({ type: "p", text });
  const h = (text) => ({ type: "h", text });
  const lead = (text) => ({ type: "lead", text });
  const list = (...items) => ({ type: "list", items });
  const steps = (...items) => ({ type: "steps", items });
  const tip = (title, text) => ({ type: "tip", title, text });
  const warn = (text) => ({ type: "warn", text });
  const note = (title, text) => ({ type: "note", title, text });
  const keys = (...items) => ({ type: "keys", items });
  const quote = (text, author) => ({ type: "quote", text, author });
  const code = (lang, label, text) => ({ type: "code", lang, label, text });
  const task = (title, text, ...checklist) => ({ type: "exercise", title, text, checklist });
  const l = (id, title, minutes, xp, summary, blocks) => ({ id, title, minutes, xp, summary, blocks });
  const c = (course) => {
    course.lessonOrder = [];
    D.paths.forEach((path) => { if (path.courses.indexOf(course.id) !== -1) course.path = path.id; });
    course.modules.forEach((m) => m.lessons.forEach((lesson) => course.lessonOrder.push(lesson)));
    D.courses.push(course);
  };
  const pl = (n, one, few, many) => {
    const abs = Math.abs(n);
    if (abs === 1) return one;
    const mod10 = abs % 10;
    const mod100 = abs % 100;
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return few;
    return many;
  };
  const lessonsLabel = (n) => n + " " + pl(n, "lekcja", "lekcje", "lekcji");
  const coursesLabel = (n) => n + " " + pl(n, "kurs", "kursy", "kursów");
  const questionsLabel = (n) => n + " " + pl(n, "pytanie", "pytania", "pytań");
  window.VD = { p, h, lead, list, steps, tip, warn, note, keys, quote, code, task, exercise: task, l, c, pl, lessonsLabel, coursesLabel, questionsLabel };
})();
