# SIGNAL — akademia Qt

[English version](README.en.md) · **Polski**

Dwujęzyczna (PL/EN), w pełni statyczna platforma do nauki Qt — od modelu obiektowego i pierwszego okna po architekturę dużej aplikacji i poziom ninja. Projekt nie wymaga budowania, npm ani zewnętrznych obrazów: działa z pliku `index.html`.

> **To platforma wyłącznie teoretyczna.** Nie zawiera kompilatora, sandboxa ani testów w przeglądarce. Kod z lekcji przenosisz do Qt Creator, budujesz i debugujesz we własnym projekcie. Platforma daje teorię, fragmenty kodu, quizy, notatki i postęp.

## Jak uruchomić

1. Otwórz `index.html` w przeglądarce (dwuklik lub `file:///.../qt-academy/index.html`).
2. Kliknij **Zacznij za darmo** albo **Wejdź do platformy**.
3. Przełącz język przyciskiem **PL / EN** w nawigacji lub landing page — wybór zapisuje się w `localStorage` pod kluczem `qt-academy-lang`. Możesz też wymusić język parametrem `?lang=en` lub `?lang=pl`.
4. Postęp, quizy i notatki zapisują się lokalnie w `localStorage` pod kluczem `signal.v1`.

Nie jest potrzebny serwer lokalny. Wszystkie ścieżki są względne, a grafiki to SVG/CSS. Jedyny zewnętrzny element to fonty z Google Fonts — bez internetu przeglądarka użyje fontów systemowych.

## Co zawiera platforma

- **10 kursów** i **40 lekcji** w dwóch ścieżkach:
  - **Qt — fundamenty** — Fundamenty Qt, Sygnały i sloty, Widgety i layouty, Model/View, QML i Qt Quick.
  - **Qt — poziom ninja** — Wątki i współbieżność, Sieć, pliki i dane, Architektura aplikacji, Wydajność i diagnostyka, Qt Ninja.
- Każda lekcja, kurs, quiz, odznaka, ścieżka i ściągawka dostępne są w **dwóch językach (PL / EN)** — przełącznik języka zmienia całą treść bez przeładowania strony.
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
├── index.html                  # landing (PL/EN)
├── platform.html               # aplikacja SPA (PL/EN)
├── README.md                   # ten plik (PL)
├── README.en.md                # wersja angielska
└── assets/
    ├── css/
    │   └── style.css           # design system, landing, platforma, przełącznik języka
    └── js/
        ├── data.js             # model danych, ścieżki, odznaki, helpery dwujęzyczne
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
        ├── platform.js         # routing, widoki, quizy, postęp, język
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

## Dwujęzyczność (PL / EN)

- Każdy widoczny tekst jest parą `{ pl, en }` budowaną helperem `b("polski", "english")` z `window.VD`.
- Aktywny język wybiera `tx(pair)` na podstawie `localStorage["qt-academy-lang"]`, parametru `?lang=en|pl` lub domyślnego `pl`. Wybór ustawia też `<html lang>` i `data-lang` oraz podświetla przycisk PL/EN.
- Nawigacja, przyciski, nagłówki, quizy, osiągnięcia, poziomy i etykiety liczby mnogiej (`lessonsLabel`, `coursesLabel`, `questionsLabel`) są tłumaczone dynamicznie.
- Fragmenty kodu w blokach `code(...)` pozostają niezmienione (włącznie z komentarzami w kodzie) — tłumaczone są tylko ich etykiety i otaczający tekst.

## Dodawanie treści

Kursy rejestrują się same przez helpery z `window.VD`. Wszystkie teksty przekazuj jako pary `b(pl, en)`:

```js
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, code, exercise, l, c } = window.VD;

  c({
    id: "nowy-kurs",
    title: b("Nowy kurs", "New course"),
    subtitle: b("Krótki opis.", "Short description."),
    level: "Średni", // normalizeLevel() mapuje na "intermediate"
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
            code("C++", b("etykieta", "label"), "// fragment kodu"),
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

Po dodaniu pliku dopisz `<script>` w `index.html` i `platform.html`. Identyfikator kursu musi znajdować się na liście `courses` wybranej ścieżki w `data.js`.

## Zasady treści

- Każdy tekst interfejsu i kursu ma wersję polską i angielską; kod i nazwy API pozostają po angielsku.
- Każda lekcja: jedna konkretna umiejętność, fragment kodu i ćwiczenie do wykonania poza platformą.
- Quiz zawsze ma 4 pytania, 4 odpowiedzi i pole `explain`.
- Bez kompilatora, sandboxa i testów w przeglądarce — to świadoma decyzja projektowa.
- Brak zewnętrznych obrazów; ilustracje to SVG i CSS.
- Motyw jasny: zieleń Qt, teal, błękit i ciepły akcent.
