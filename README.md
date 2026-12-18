# SIGNAL — akademia Qt

Polskojęzyczna, w pełni statyczna platforma do nauki Qt — od modelu obiektowego i pierwszego okna po architekturę dużej aplikacji i poziom ninja. Projekt nie wymaga budowania, npm ani zewnętrznych obrazów: działa z pliku `index.html`.

> **To platforma wyłącznie teoretyczna.** Nie zawiera kompilatora, sandboxa ani testów w przeglądarce. Kod z lekcji przenosisz do Qt Creator, budujesz i debugujesz we własnym projekcie. Platforma daje teorię, fragmenty kodu, quizy, notatki i postęp.

## Jak uruchomić

1. Otwórz `index.html` w przeglądarce (dwuklik lub `file:///.../qt-academy/index.html`).
2. Kliknij **Zacznij za darmo** albo **Wejdź do platformy**.
3. Postęp, quizy i notatki zapisują się lokalnie w `localStorage` pod kluczem `signal.v1`.

Nie jest potrzebny serwer lokalny. Wszystkie ścieżki są względne, a grafiki to SVG/CSS. Jedyny zewnętrzny element to fonty z Google Fonts — bez internetu przeglądarka użyje fontów systemowych.

## Co zawiera platforma

- **10 kursów** i **40 lekcji** w dwóch ścieżkach:
  - **Qt — fundamenty** — Fundamenty Qt, Sygnały i sloty, Widgety i layouty, Model/View, QML i Qt Quick.
  - **Qt — poziom ninja** — Wątki i współbieżność, Sieć i dane, Architektura aplikacji, Wydajność i diagnostyka, Qt Ninja.
- Lekcje z blokami treści: teoria, kroki, fragmenty kodu C++/QML/CMake, wskazówki, ostrzeżenia i ćwiczenia do wykonania w Qt Creator.
- **Quizy** (4 pytania na kurs) z wyjaśnieniami i zapisem najlepszego wyniku.
- **Panel nauki**: postęp, seria dni, XP, poziomy, rekomendacje.
- **Katalog kursów** z filtrami ścieżki, poziomu i wyszukiwaniem.
- **Ściągawka** — statyczna referencja: cykl życia aplikacji, sygnały i sloty, klasy, QML, debugowanie i słownik.
- **Odznaki** (14) i poziomy od Nowicjusza do Ninja.
- **Wyszukiwarka** (`Ctrl+K` lub `/`) po kursach i lekcjach.
- **Notatki** do każdej lekcji, zapisywane automatycznie.
- Pełna obsługa klawiatury w wyszukiwarce i nawigacja hash SPA.

## Struktura projektu

```
qt-academy/
├── index.html                  # landing
├── platform.html               # aplikacja SPA
├── README.md
└── assets/
    ├── css/
    │   └── style.css           # design system, landing, platforma
    └── js/
        ├── data.js             # model danych, ścieżki, odznaki, helpery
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
        ├── icons.js            # zestaw ikon SVG
        ├── platform.js         # routing, widoki, quizy, postęp
        └── landing.js          # renderowanie landingu
```

## Mapa kursów

| Ścieżka | Kurs | Lekcje |
| --- | --- | --- |
| Qt — fundamenty | Fundamenty Qt | 4 |
| Qt — fundamenty | Sygnały i sloty | 4 |
| Qt — fundamenty | Widgety i layouty | 4 |
| Qt — fundamenty | Model/View | 4 |
| Qt — fundamenty | QML i Qt Quick | 4 |
| Qt — poziom ninja | Wątki i współbieżność | 4 |
| Qt — poziom ninja | Sieć, pliki i dane | 4 |
| Qt — poziom ninja | Architektura aplikacji | 4 |
| Qt — poziom ninja | Wydajność i diagnostyka | 4 |
| Qt — poziom ninja | Qt Ninja | 4 |

Łącznie: 10 kursów, 40 lekcji, około 37 godzin materiału i 40 pytań quizowych.

## Dodawanie treści

Kursy rejestrują się same przez helpery z `window.VD`:

```js
(function () {
  const { p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.VD;

  c({
    id: "nowy-kurs",
    title: "Nowy kurs",
    subtitle: "Krótki opis.",
    level: "Średni",
    hours: 3,
    palette: ["#0e9f6e", "#0ea5e9"],
    motif: "window",
    icon: "layers",
    description: "Opis kursu.",
    outcomes: ["Efekt 1", "Efekt 2", "Efekt 3"],
    modules: [
      {
        title: "Moduł",
        lessons: [
          l("x1-01", "Tytuł lekcji", 40, 60, "Streszczenie.", [
            lead("Wprowadzenie."),
            h("Nagłówek"),
            p("Akapit."),
            code("C++", "etykieta", "// fragment kodu"),
            exercise("Ćwiczenie", "Zadanie w Qt Creator.", "Kryterium 1", "Kryterium 2")
          ])
        ]
      }
    ],
    quiz: {
      title: "Quiz",
      questions: [
        { q: "Pytanie?", options: ["A", "B", "C", "D"], answer: 1, explain: "Wyjaśnienie." }
      ]
    }
  });
})();
```

Po dodaniu pliku dopisz `<script>` w `index.html` i `platform.html`. Identyfikator kursu musi znajdować się na liście `courses` wybranej ścieżki w `data.js`.

## Zasady treści

- Wszystko po polsku, kod i nazwy API po angielsku.
- Każda lekcja: jedna konkretna umiejętność, fragment kodu i ćwiczenie do wykonania poza platformą.
- Quiz zawsze ma 4 pytania, 4 odpowiedzi i pole `explain`.
- Bez kompilatora, sandboxa i testów w przeglądarce — to świadoma decyzja projektowa.
- Brak zewnętrznych obrazów; ilustracje to SVG i CSS.
- Motyw jasny: zieleń Qt, teal, błękit i ciepły akcent.
