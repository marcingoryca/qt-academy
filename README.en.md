# SIGNAL — Qt academy

[Polish version](README.md) · **English**

A bilingual (PL/EN), fully static learning platform for Qt — from the object model and your first window to large-application architecture and ninja level. The project needs no build step, npm or external images: it runs straight from `index.html`.

> **This is a theory-only platform.** It contains no compiler, sandbox or in-browser tests. You move the lesson code into Qt Creator, build it and debug it in your own project. The platform provides theory, code snippets, quizzes, notes and progress tracking.

## How to run

1. Open `index.html` in a browser (double-click or `file:///.../qt-academy/index.html`).
2. Click **Start for free** or **Open the platform**.
3. Switch the language with the **PL / EN** button in the navigation or on the landing page — the choice is saved in `localStorage` under `qt-academy-lang`. You can also force a language with `?lang=en` or `?lang=pl`.
4. Progress, quiz scores and notes are saved locally in `localStorage` under `signal.v1`.

No local server is required. All paths are relative and the artwork is pure SVG/CSS. The only external asset is Google Fonts — without internet access the browser falls back to system fonts.

## What the platform includes

- **10 courses** and **40 lessons** across two paths:
  - **Qt — foundations** — Qt Foundations, Signals and Slots, Widgets and Layouts, Model/View, QML and Qt Quick.
  - **Qt — ninja level** — Threads and Concurrency, Networking, Files and Data, Application Architecture, Performance and Diagnostics, Qt Ninja.
- Every lesson, course, quiz, badge, path and cheat sheet is available in **both languages (PL / EN)** — switching the language swaps all content without reloading the page.
- Lessons built from content blocks: theory, steps, C++/QML/CMake code snippets, tips, warnings and exercises to complete in Qt Creator.
- **Quizzes** (4 questions per course) with explanations and best-score tracking.
- **Learning panel**: progress, day streak, XP, levels and recommendations.
- **Course catalog** with path and level filters plus search.
- **Cheat sheet** — a static reference: application lifecycle, signals and slots, classes, QML, debugging and glossary.
- **Badges** (14) and levels from Novice to Ninja.
- **Search** (`Ctrl+K` or `/`) across courses and lessons.
- **Notes** for every lesson, saved automatically.
- Full keyboard support in search and hash-based SPA navigation.

## Project structure

```
qt-academy/
├── index.html                  # landing page (PL/EN)
├── platform.html               # SPA application (PL/EN)
├── README.md                   # Polish version
├── README.en.md                # this file (EN)
└── assets/
    ├── css/
    │   └── style.css           # design system, landing, platform, language switch
    └── js/
        ├── data.js             # data model, paths, badges, bilingual helpers
        ├── courses-01-fundamenty.js
        ├── courses-02-sygnaly.js
        ├── courses-03-widzety.js
        ├── courses-04-modele.js
        ├── courses-05-qml.js
        ├── courses-06-watki.js
        ├── courses-07-siec.js
        ├── courses-08-architektura.js
        ├── courses-09-wydajnosc.js
        ├── courses-10-ninja.js
        ├── icons.js            # SVG icon set
        ├── platform.js         # routing, views, quizzes, progress, language
        └── landing.js          # landing page rendering
```

## Course map

| Path | Course | Lessons |
| --- | --- | --- |
| Qt — foundations | Qt Foundations | 4 |
| Qt — foundations | Signals and Slots | 4 |
| Qt — foundations | Widgets and Layouts | 4 |
| Qt — foundations | Model/View | 4 |
| Qt — foundations | QML and Qt Quick | 4 |
| Qt — ninja level | Threads and Concurrency | 4 |
| Qt — ninja level | Networking, Files and Data | 4 |
| Qt — ninja level | Application Architecture | 4 |
| Qt — ninja level | Performance and Diagnostics | 4 |
| Qt — ninja level | Qt Ninja | 4 |

Total: 10 courses, 40 lessons, around 37 hours of material and 40 quiz questions.

## Bilingual support (PL / EN)

- Every visible string is a `{ pl, en }` pair created with the `b("polski", "english")` helper from `window.VD`.
- `tx(pair)` selects the active language based on `localStorage["qt-academy-lang"]`, the `?lang=en|pl` query parameter, or the `pl` default. The choice is also reflected in `<html lang>`, `data-lang` and the active PL/EN button.
- Navigation, buttons, headings, quizzes, achievements, levels and plural labels (`lessonsLabel`, `coursesLabel`, `questionsLabel`) are translated dynamically.
- Code snippets inside `code(...)` stay unchanged (including comments in the code) — only their labels and surrounding prose are translated.

## Adding content

Courses register themselves through helpers from `window.VD`. Pass every text as a `b(pl, en)` pair:

```js
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.VD;

  c({
    id: "new-course",
    title: b("Nowy kurs", "New course"),
    subtitle: b("Krótki opis.", "Short description."),
    level: "Średni", // normalizeLevel() maps it to "intermediate"
    hours: 3,
    palette: ["#0e9f6e", "#0ea5e9"],
    motif: "window",
    icon: "layers",
    description: b("Opis kursu.", "Course description."),
    outcomes: [b("Efekt 1", "Outcome 1"), b("Efekt 2", "Outcome 2"), b("Efekt 3", "Outcome 3")],
    modules: [
      {
        title: b("Moduł", "Module"),
        lessons: [
          l("x1-01", b("Tytuł lekcji", "Lesson title"), 40, 60, b("Streszczenie.", "Summary."), [
            lead(b("Wprowadzenie.", "Introduction.")),
            h(b("Nagłówek", "Heading")),
            p(b("Akapit.", "Paragraph.")),
            code("C++", b("etykieta", "label"), "// code snippet"),
            exercise(b("Ćwiczenie", "Exercise"), b("Zadanie w Qt Creator.", "Task in Qt Creator."), b("Kryterium 1", "Criterion 1"), b("Kryterium 2", "Criterion 2"))
          ])
        ]
      }
    ],
    quiz: {
      title: b("Quiz", "Quiz"),
      questions: [
        { q: b("Pytanie?", "Question?"), options: [b("A", "A"), b("B", "B"), b("C", "C"), b("D", "D")], answer: 1, explain: b("Wyjaśnienie.", "Explanation.") }
      ]
    }
  });
})();
```

After adding a file, include it with a `<script>` tag in both `index.html` and `platform.html`. The course id must be listed in the `courses` array of the chosen path in `data.js`.

## Content guidelines

- Every piece of UI and course text has both a Polish and an English version; code and API names stay in English.
- Each lesson teaches one concrete skill, includes a code snippet and ends with an exercise to complete outside the platform.
- Every quiz has 4 questions, 4 answers and an `explain` field.
- No compiler, sandbox or in-browser tests — that is a deliberate design decision.
- No external images; all illustrations are SVG and CSS.
- Light theme: Qt green, teal, sky blue and a warm accent.
