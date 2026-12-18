/* SIGNAL — kurs 02: Sygnały i sloty */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "sygnaly",
    title: "Sygnały i sloty",
    subtitle: "Mechanizm komunikacji, który zastępuje sztywne zależności między obiektami.",
    level: "Podstawy+",
    hours: 3,
    palette: ["#0ea5e9", "#0e9f6e"],
    motif: "signal",
    icon: "zap",
    description: "Sygnały i sloty od środka: meta-object, składnia connect, lambdy z kontekstem, typy połączeń, własne sygnały i właściwości. Kurs tłumaczy zarówno wygodę, jak i pułapki cyklu życia połączeń.",
    outcomes: [
      "Rozumiesz, jak MOC i meta-object realizują sygnały i sloty.",
      "Dobierasz składnię connect i typ połączenia do sytuacji.",
      "Projektujesz własne sygnały, właściwości i bezpieczne połączenia."
    ],
    modules: [
      {
        title: "Mechanizm",
        lessons: [
          l("v2-01", "Sygnały i sloty od środka", 55, 60, "Meta-object, MOC i to, co naprawdę dzieje się po connect().", [
            lead("Sygnał to zdarzenie ogłoszone przez obiekt. Slot to funkcja, która może je odebrać. Połączenie nie jest magicznym callbackiem zapisanym w jednym obiekcie — to wpis w systemie meta-obiektów, który Qt potrafi odnaleźć i wywołać w czasie działania."),
            p("Qt rozszerza C++ o introspekcję. Klasy z makrem <code>Q_OBJECT</code> otrzymują od MOC dodatkowy kod: statyczny meta-obiekt, tablicę metod, listę sygnałów i slotów, informacje o właściwościach oraz funkcję wywołującą metody po nazwie. Bez tego Qt nie mogłoby łączyć sygnałów w czasie działania ani obsługiwać QML."),
            h("Sygnał to deklaracja, nie implementacja"),
            p("W sekcji <code>signals</code> deklarujesz funkcję, ale nie piszesz jej ciała. MOC generuje implementację, która sprawdza, kto jest połączony, i wywołuje odpowiednie sloty. Makro <code>emit</code> nie robi nic poza dokumentacją intencji — po preprocessing'u jest puste. Sygnał wywołujesz jak zwykłą funkcję."),
            code("C++", "własny sygnał i slot", `class Licznik : public QObject {
    Q_OBJECT

public:
    explicit Licznik(QObject *parent = nullptr) : QObject(parent) {}

    void dodaj(int wartosc)
    {
        if (wartosc == 0) {
            return;
        }
        m_wartosc += wartosc;
        emit zmieniono(m_wartosc);
    }

    int wartosc() const { return m_wartosc; }

signals:
    void zmieniono(int nowaWartosc);

private:
    int m_wartosc = 0;
};

connect(licznik, &Licznik::zmieniono, etykieta, [etykieta](int wartosc) {
    etykieta->setText(QString::number(wartosc));
});`),
            p("Powyższe połączenie jest sprawdzane przez kompilator: typy argumentów sygnału i lambdy muszą być zgodne, a obiekt po stronie sygnału musi istnieć. To przewaga nowoczesnej składni nad starym <code>SIGNAL()/SLOT()</code>, które było sprawdzane dopiero w czasie działania."),
            h("Połączenie ma właściciela"),
            p("Każde połączenie jest powiązane z obiektem nadawcy i odbiorcy. Gdy jeden z nich zostanie zniszczony, Qt automatycznie usuwa połączenie. To dlatego nie musisz ręcznie rozłączać wszystkiego przy zamykaniu okna. Problem pojawia się wtedy, gdy lambda przechwytuje surowy wskaźnik do obiektu, który nie jest odbiorcą połączenia — Qt nie wie wtedy, że lambda zależy od tego obiektu."),
            note("Cztery argumenty connect", "Pełna składnia connect(sender, sygnał, receiver, slot) wiąże połączenie z odbiorcą. W wersji z lambdą możesz podać kontekst jako trzeci argument: connect(sender, sygnał, context, lambda). Kontekst decyduje o cyklu życia połączenia i o wątku wykonania."),
            tip("Myśl o połączeniu jak o kontrakcie", "Nadawca obiecuje, że w pewnym momencie wywoła sygnał. Odbiorca deklaruje, co wtedy zrobi. Nie musi znać nadawcy, a nadawca nie musi znać odbiorcy. To właśnie ta niezależność czyni sygnały dobrym narzędziem architektury."),
            warn("Dziedziczenie po QObject wymaga Q_OBJECT w klasie pochodnej, jeśli deklarujesz tam sygnały, sloty lub właściwości. Brak makra daje błędy linkowania lub połączenia, które nigdy nie działają — a kompilator nie zawsze ostrzeże."),
            exercise("Pierwszy własny sygnał", "Zbuduj klasę QObject z licznikiem i sygnałem informującym o zmianie. Połącz sygnał z etykietą przez lambdę z kontekstem. Następnie dodaj drugi slot i sprawdź, że oba odbierają to samo zdarzenie.", "Sygnał ma sensowną nazwę i typ argumentu", "Połączenie używa kontekstu", "Zniszczenie etykiety nie powoduje błędu")
          ]),
          l("v2-02", "connect w praktyce", 50, 60, "Składnie, lambdy, przeciążenia, QSignalBlocker i rozłączanie bez chaosu.", [
            lead("Sygnały i sloty są tak dobre, jak sposób ich łączenia. Qt daje kilka wariantów connect — od klasycznego po lambdy z kontekstem. Wybór wpływa na bezpieczeństwo, czytelność i koszt."),
            p("Najczęstsza składnia używa wskaźników do metod: <code>connect(nadawca, &Klasa::sygnal, odbiorca, &Klasa::slot)</code>. Kompilator sprawdza zgodność typów, a Qt zapisuje połączenie w meta-obiekcie. Jeśli metoda jest przeciążona, trzeba wskazać wersję przez <code>qOverload</code> lub rzutowanie."),
            h("Warianty, które warto znać"),
            list(
              "<strong>Metoda – metoda</strong> — klasyczne, czytelne połączenie między obiektami.",
              "<strong>Metoda – lambda bez kontekstu</strong> — krótkie akcje; połączenie żyje tak długo jak nadawca.",
              "<strong>Metoda – kontekst – lambda</strong> — preferowane, gdy lambda dotyka innych obiektów.",
              "<strong>Połączenie jednorazowe</strong> — z Qt::SingleShotConnection w Qt 6.5+ lub ręcznym disconnect.",
              "<strong>Qt::UniqueConnection</strong> — chroni przed wielokrotnym dodaniem tego samego połączenia."
            ),
            code("C++", "lambdy i kontekst", `auto *przycisk = new QPushButton("Zapisz", okno);
auto *status = new QLabel("Gotowe", okno);

// Kontekst = status. Gdy status zniknie, połączenie też.
connect(przycisk, &QPushButton::clicked, status, [status] {
    status->setText("Zapisano");
});

// Przeciążona metoda wymaga wskazania wersji
connect(slider, &QSlider::valueChanged, this, &Okno::ustawWartosc);

// Jednorazowa reakcja
connect(przycisk, &QPushButton::clicked, okno, [] {
    qInfo() << "Pierwsze kliknięcie";
}, Qt::SingleShotConnection);`),
            p("Warto zauważyć, że lambda z kontekstem ma własny cykl życia niezależny od nadawcy. Jeśli kontekst zostanie zniszczony, połączenie jest usuwane, nawet gdy nadawca nadal istnieje. To najprostszy sposób uniknięcia wywołań na martwym wskaźniku."),
            h("Cisza na czas zmiany"),
            p("Gdy programowo zmieniasz wartość widgetu, jego sygnał może wywołać logikę, której w tym momencie nie chcesz. <code>QSignalBlocker</code> tymczasowo blokuje sygnały obiektu w bezpieczny, wyjątkowo odporny sposób — odblokowanie nastąpi w destruktorze."),
            code("C++", "QSignalBlocker", `{
    const QSignalBlocker blocker(slider);
    slider->setValue(50); // valueChanged nie zostanie wyemitowane
}
// Po wyjściu z zakresu sygnały wracają do normy.`),
            note("QObject::disconnect", "Możesz rozłączyć konkretne połączenie, wszystkie połączenia danego sygnału albo wszystkie połączenia obiektu. Zwracany obiekt QMetaObject::Connection pozwala rozłączyć dokładnie to jedno połączenie później. Przechowuj go, jeśli naprawdę potrzebujesz precyzji."),
            tip("Nie łącz wszystkiego ze wszystkim", "Jeśli jeden obiekt emituje pięć sygnałów, a drugi reaguje na wszystkie, może to oznaczać, że brakuje warstwy pośredniej. Sygnały mają opisywać znaczące zdarzenia, nie każdą zmianę pola."),
            warn("Lambda bez kontekstu, która przechwytuje this lub wskaźnik do innego obiektu, żyje tak długo jak nadawca. Jeśli nadawca jest długowieczny, a przechwycony obiekt krótkotrwały, dostaniesz dangling pointer. Zawsze podawaj kontekst, gdy lambda dotyka obiektów QObject."),
            exercise("Trzy warianty połączenia", "W jednym oknie połącz przycisk z etykietą trzema sposobami: metodą, lambdą z kontekstem i połączeniem jednorazowym. Następnie zablokuj sygnał slidera przy ustawianiu wartości i sprawdź, że etykieta nie reaguje.", "Każde połączenie ma jasny właściciel", "Jednorazowe wywołanie nie powtarza się", "QSignalBlocker nie zostawia trwale zablokowanego obiektu")
          ])
        ]
      },
      {
        title: "Bezpieczeństwo i własne API",
        lessons: [
          l("v2-03", "Cykl życia połączeń i pułapki", 55, 60, "Kto żyje dłużej, jak działają typy połączeń i dlaczego sender() bywa zdradliwy.", [
            lead("Sygnał może dotrzeć do odbiorcy w innym momencie, w innym wątku albo po tym, jak część obiektów zniknęła. Bezpieczne połączenia wynikają z jasnych zasad własności, a nie z nadziei, że kolejność zdarzeń będzie łaskawa."),
            p("Qt automatycznie usuwa połączenie, gdy zniszczony zostanie nadawca lub odbiorca. To jednak nie chroni przed sytuacjami, w których lambda przechwytuje obiekt niebędący odbiorcą. Nie chroni też przed logiką, która zakłada, że połączenie nastąpi dokładnie raz i natychmiast."),
            h("Typy połączeń"),
            list(
              "<strong>Qt::AutoConnection</strong> — domyślne; bezpośrednie w tym samym wątku, kolejkowane między wątkami.",
              "<strong>Qt::DirectConnection</strong> — slot wykonuje się natychmiast w wątku nadawcy, także gdy odbiorca należy do innego wątku.",
              "<strong>Qt::QueuedConnection</strong> — zdarzenie trafia do kolejki wątku odbiorcy i wykona się później.",
              "<strong>Qt::BlockingQueuedConnection</strong> — nadawca czeka na zakończenie slotu; nigdy nie używaj tego w tym samym wątku.",
              "<strong>Qt::UniqueConnection</strong> — flaga łączona z innym typem, zapobiega duplikatom."
            ),
            p("Zrozumienie różnicy między bezpośrednim a kolejkowanym połączeniem jest kluczowe dla wątków. Bezpośrednie wywołanie nie przełącza wątku: slot wykonuje się tam, gdzie wyemitowano sygnał. Kolejkowane odkłada wykonanie do pętli zdarzeń odbiorcy, co jest bezpieczne dla GUI, ale zmienia czas i kolejność."),
            code("C++", "połączenie między wątkami", `connect(worker, &Worker::wynikGotowy,
        this, &Okno::pokazWynik,
        Qt::QueuedConnection);

// Slot Okno::pokazWynik wykona się w wątku GUI,
// mimo że sygnał wyemitowano w wątku roboczym.`),
            h("sender() i reentrancy"),
            p("W slocie możesz sprawdzić <code>sender()</code>, ale to prowadzi do kodu, który zachowuje się różnie w zależności od tego, kto wywołał zdarzenie. Znacznie czytelniej jest przekazać potrzebne dane w argumencie sygnału albo użyć osobnych slotów. Wyjątkiem bywają generyczne edytory i dynamiczne interfejsy."),
            p("Uważaj też na ponowne wejście. Slot może zostać wywołany ponownie, zanim poprzednie wywołanie się zakończy — na przykład gdy w trakcie obsługi kliknięcia wywołasz processEvents albo otworzysz modalny dialog. Zabezpieczaj stan flagą lub projektuj operacje jako idempotentne."),
            note("Blokowanie wątku", "BlockingQueuedConnection zakleszczy aplikację, jeśli nadawca i odbiorca są w tym samym wątku. To najczęstszy błąd przy próbie „synchronicznego” wywołania z wątku roboczego do GUI."),
            tip("Preferuj sygnały jednokierunkowe", "Dobry sygnał opisuje zdarzenie, a nie żądanie zwrotne. Jeśli potrzebujesz odpowiedzi, rozważ osobny sygnał wyniku i stan oczekiwania w obiekcie, zamiast ukrytego sprzężenia zwrotnego."),
            warn("Nie przechowuj surowego wskaźnika do QObject w lambdzie, jeśli nie masz gwarancji, że obiekt żyje. Użyj QPointer, kontekstu połączenia albo sygnału z argumentem wartościowym."),
            exercise("Symulacja kolejki zdarzeń", "Utwórz obiekt roboczy, który emituje wynik kilka razy, i połącz go z etykietą w GUI. Porównaj zachowanie DirectConnection i QueuedConnection, logując identyfikator wątku. Opisz, co się zmienia i dlaczego.", "Wiesz, w którym wątku wykonuje się slot", "Rozumiesz różnicę czasu wykonania", "Nie blokujesz GUI")
          ]),
          l("v2-04", "Własne sygnały, właściwości i typy", 55, 60, "Q_PROPERTY, QMetaType i dane, które mogą przejść przez kolejkę zdarzeń.", [
            lead("Sygnały są użyteczne także poza GUI: opisują zmiany stanu w modelach, usługach i warstwie danych. Aby działały przewidywalnie, muszą mieć dobrze zaprojektowane argumenty i zarejestrowane typy."),
            p("Sygnał powinien nieść to, co odbiorca naprawdę potrzebuje, i nic więcej. Przekazywanie całego obiektu przez referencję bywa wygodne w tym samym wątku, ale w połączeniu kolejkowanym Qt musi skopiować argument. Jeśli typ nie jest znany systemowi meta-typów, połączenie zgłosi błąd w czasie działania."),
            h("Właściwości jako API obiektu"),
            p("Makro <code>Q_PROPERTY</code> opisuje właściwość czytelną i zapisywalną, którą można odczytać przez meta-system, powiązać z QML albo animować. Wymaga gettera, opcjonalnego settera i sygnału notify. To sygnał notify informuje bindings QML o zmianie — bez niego interfejs nie odświeży się automatycznie."),
            code("C++", "właściwość z sygnałem notify", `class Ustawienia : public QObject {
    Q_OBJECT
    Q_PROPERTY(QString motyw READ motyw WRITE ustawMotyw NOTIFY motywZmieniony)

public:
    QString motyw() const { return m_motyw; }

    void ustawMotyw(const QString &nowy)
    {
        if (nowy == m_motyw) {
            return;
        }
        m_motyw = nowy;
        emit motywZmieniony();
    }

signals:
    void motywZmieniony();

private:
    QString m_motyw = "jasny";
};`),
            h("Typy w połączeniach kolejkowanych"),
            p("Gdy sygnał przechodzi między wątkami, Qt kopiuje argumenty do zdarzenia. Typ musi być znany przez <code>QMetaType</code> i mieć publiczny konstruktor kopiujący oraz destruktor. Typy wbudowane i większość typów Qt jest zarejestrowana automatycznie; własne struktury trzeba zarejestrować."),
            code("C++", "rejestracja własnego typu", `struct Wynik {
    int kod = 0;
    QString opis;
};

Q_DECLARE_METATYPE(Wynik)

// Rejestracja przed pierwszym połączeniem kolejkowanym
qRegisterMetaType<Wynik>("Wynik");

emit zakonczono(Wynik{ 0, "OK" });`),
            note("Q_DECLARE_METATYPE a qRegisterMetaType", "Q_DECLARE_METATYPE informuje kompilator i meta-system o typie. qRegisterMetaType rejestruje nazwę w czasie działania, co jest potrzebne przy połączeniach kolejkowanych i API opartych na nazwach. W Qt 6 wiele typów rejestruje się automatycznie, ale własne struktury nadal wymagają jawnej decyzji."),
            tip("Sygnały nazywaj od zdarzenia", "Dobrze: valueChanged, saveFinished, connectionLost. Źle: update, doIt, onButton. Nazwa sygnału powinna dać odbiorcy odpowiedź na pytanie „co się stało?”, bez zaglądania do implementacji."),
            warn("Nie emituj sygnału notify z settera, jeśli wartość się nie zmieniła. Powoduje to zbędne odświeżenia, pętle bindingów i trudne do znalezienia cykle. Zawsze porównuj nową wartość ze stanem."),
            exercise("Model ustawień", "Zaprojektuj klasę z co najmniej trzema właściwościami Q_PROPERTY i sygnałami notify. Podłącz ją do prostego formularza, a następnie sprawdź, że zmiana wartości programowo i przez interfejs wywołuje ten sam sygnał dokładnie raz.", "Każda właściwość ma getter, setter i notify", "Setter nie emituje sygnału bez zmiany", "Typy przechodzą przez połączenie kolejkowane")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: sygnały i sloty",
      questions: [
        { q: "Co generuje MOC dla klasy z Q_OBJECT?", options: ["Plik wykonywalny", "Meta-obiekt, informacje o sygnałach, slotach i właściwościach", "Dokumentację HTML", "Plik tłumaczenia"], answer: 1, explain: "MOC tworzy kod meta-obiektu, który umożliwia introspekcję, połączenia i integrację z QML." },
        { q: "Który typ połączenia sprawia, że slot wykonuje się w wątku odbiorcy?", options: ["Qt::DirectConnection", "Qt::QueuedConnection", "Qt::UniqueConnection", "Qt::AutoConnection zawsze w wątku nadawcy"], answer: 1, explain: "QueuedConnection odkłada wywołanie do pętli zdarzeń wątku odbiorcy." },
        { q: "Po co podawać kontekst w connect(sender, signal, context, lambda)?", options: ["Aby przyspieszyć połączenie", "Aby połączenie żyło nie dłużej niż kontekst", "Aby wymusić DirectConnection", "Aby zarejestrować typ w QMetaType"], answer: 1, explain: "Kontekst jest odbiorcą połączenia. Gdy kontekst zniknie, połączenie zostanie automatycznie usunięte." },
        { q: "Czego wymaga własny typ przekazywany przez połączenie kolejkowane?", options: ["Dziedziczenia po QWidget", "Rejestracji w systemie meta-typów i kopiowalności", "Dziedziczenia po QThread", "Bycia wskaźnikiem"], answer: 1, explain: "Argumenty połączenia kolejkowanego są kopiowane, więc typ musi być znany QMetaType i mieć poprawną semantykę kopiowania." }
      ]
    }
  });
})();
