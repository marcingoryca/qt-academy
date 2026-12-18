/* SIGNAL — kurs 08: Architektura aplikacji */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "architektura",
    title: "Architektura aplikacji",
    subtitle: "Warstwy, MVVM, wtyczki i tłumaczenia — Qt w skali projektu.",
    level: "Zaawansowany",
    hours: 4,
    palette: ["#475569", "#0ea5e9"],
    motif: "architecture",
    icon: "frame",
    description: "Projektowanie większej aplikacji Qt: granice warstw, zależności, modele prezentacji, wtyczki, internacjonalizacja i zarządzanie konfiguracją. Kurs uczy decyzji, które po roku nadal pozwalają rozwijać kod.",
    outcomes: [
      "Rozdzielasz domenę, interfejs i infrastrukturę.",
      "Projektujesz modele prezentacji z myślą o QML i widgetach.",
      "Dodajesz wtyczki, tłumaczenia i migracje ustawień."
    ],
    modules: [
      {
        title: "Struktura",
        lessons: [
          l("v8-01", "Warstwy i kierunek zależności", 55, 60, "Jak nie zamienić aplikacji w jedną wielką klasę okna.", [
            lead("Architektura zaczyna się od pytania, co od czego zależy. Jeśli logika biznesowa zna widgety, a widok zna szczegóły bazy danych, każda zmiana ciągnie za sobą dziesiątki plików. Celem jest odwrócenie tych zależności."),
            p("Podstawowy podział to domena (reguły i pojęcia biznesowe), aplikacja (przypadki użycia, koordynacja) oraz infrastruktura (pliki, sieć, baza, system). Interfejs użytkownika jest kolejną warstwą, która tłumaczy intencje użytkownika na wywołania aplikacji i prezentuje wyniki."),
            h("Kierunek zależności"),
            p("Warstwy wewnętrzne nie powinny znać zewnętrznych. Domena nie może include'ować QWidget ani QNetworkAccessManager. Jeśli potrzebuje danych, definiuje interfejs repozytorium, a infrastruktura dostarcza implementację. To odwrócenie zależności pozwala testować logikę bez GUI i sieci."),
            code("C++", "interfejs repozytorium", `class ProjektRepository {
public:
    virtual ~ProjektRepository() = default;
    virtual QVector<Projekt> wszystkie() const = 0;
    virtual std::optional<Projekt> znajdz(const QString &id) const = 0;
    virtual bool zapisz(const Projekt &projekt) = 0;
};

class PlikoweRepozytorium final : public ProjektRepository {
public:
    explicit PlikoweRepozytorium(QString katalog)
        : m_katalog(std::move(katalog)) {}

    QVector<Projekt> wszystkie() const override;
    std::optional<Projekt> znajdz(const QString &id) const override;
    bool zapisz(const Projekt &projekt) override;

private:
    QString m_katalog;
};`),
            p("Warstwa aplikacji otrzymuje interfejs, nie konkretną klasę. W punkcie startowym aplikacji — composition root — tworzysz implementacje i wstrzykujesz je do obiektów. Domena nie wie, czy dane pochodzą z pliku, bazy czy pamięci."),
            list(
              "<strong>Domena</strong> — czyste struktury, reguły, walidacja; bez zależności od Qt, jeśli to możliwe.",
              "<strong>Aplikacja</strong> — przypadki użycia, transakcje, koordynacja repozytoriów.",
              "<strong>Infrastruktura</strong> — pliki, HTTP, SQL, QSettings, integracje systemowe.",
              "<strong>Prezentacja</strong> — widgety, QML, modele prezentacji i formatowanie."
            ),
            note("Nie każdy projekt potrzebuje czterech warstw", "Małe narzędzie może mieć dwie lub trzy warstwy. Architektura ma obniżać koszt zmian, nie tworzyć ceremonii. Zaczynaj od wyraźnych granic w miejscach, które naprawdę się zmieniają."),
            tip("Composition root trzymaj cienki", "W funkcji main lub w klasie Application komponuj obiekty i przekazuj zależności. Nie twórz globalnych singletonów dla wygody — utrudniają testy i ukrywają cykl życia."),
            warn("Globalne singletony z dostępem do wszystkiego są najkrótszą drogą do splątania. Jeśli musisz użyć singletonu, ogranicz go do infrastruktury i wystaw wąski interfejs. Domena nie powinna wołać QSettings bezpośrednio."),
            exercise("Mapa zależności", "Weź projekt Qt z kilkoma klasami i narysuj graf zależności między plikami. Zaznacz, gdzie logika biznesowa zna GUI lub I/O. Zaproponuj jeden interfejs, który odwróci najkosztowniejszą zależność.", "Domena nie zna widgetów", "Infrastruktura implementuje interfejs", "Composition root jest w jednym miejscu")
          ]),
          l("v8-02", "MVVM i modele prezentacji", 60, 60, "Stan widoku, komendy i walidacja bez logiki w QML i widgetach.", [
            lead("Wzorce prezentacyjne różnią się nazwami, ale rozwiązują ten sam problem: oddzielić stan i zachowanie widoku od samego wyglądu. W Qt naturalnym nośnikiem stanu jest QObject z właściwościami i sygnałami."),
            p("W MVC model jest współdzielony przez widoki, a kontroler interpretuje wejście. W MVP prezenter zna widok przez interfejs. W MVVM model widoku wystawia stan i komendy, a widok wiąże się z nim deklaratywnie. Qt łączy elementy wszystkich trzech: modele danych, widoki i modele prezentacji."),
            code("C++", "model widoku formularza", `class FormularzViewModel : public QObject {
    Q_OBJECT
    Q_PROPERTY(QString imie READ imie WRITE ustawImie NOTIFY zmieniono)
    Q_PROPERTY(QString email READ email WRITE ustawEmail NOTIFY zmieniono)
    Q_PROPERTY(bool poprawny READ poprawny NOTIFY zmieniono)
    Q_PROPERTY(QString blad READ blad NOTIFY zmieniono)

public:
    QString imie() const { return m_imie; }
    QString email() const { return m_email; }
    bool poprawny() const { return m_poprawny; }
    QString blad() const { return m_blad; }

    void ustawImie(const QString &v)
    {
        if (v == m_imie) return;
        m_imie = v;
        waliduj();
    }

    void ustawEmail(const QString &v)
    {
        if (v == m_email) return;
        m_email = v;
        waliduj();
    }

    Q_INVOKABLE bool zapisz()
    {
        if (!m_poprawny) return false;
        // wywołanie przypadku użycia; bez wiedzy o widoku
        emit zapisano(m_imie, m_email);
        return true;
    }

signals:
    void zmieniono();
    void zapisano(const QString &imie, const QString &email);

private:
    void waliduj()
    {
        m_poprawny = !m_imie.trimmed().isEmpty()
                  && m_email.contains('@');
        m_blad = m_poprawny ? QString()
                            : "Uzupełnij imię i poprawny e-mail.";
        emit zmieniono();
    }

    QString m_imie;
    QString m_email;
    QString m_blad;
    bool m_poprawny = false;
};`),
            h("Komendy zamiast wywołań w widoku"),
            p("Zamiast wstawiać logikę do handlera przycisku, wystaw metodę lub komendę w modelu widoku. Widok tylko ją wywołuje. Dzięki temu tę samą logikę można przetestować bez GUI, a QML i widgety mogą korzystać z tego samego modelu."),
            h("Walidacja i stany"),
            p("Model widoku powinien rozróżniać stan pusty, ładowanie, błąd i gotowość. Jeśli widok sam decyduje o widoczności spinnera na podstawie pięciu flag, logika rozjeżdża się między widokami. Wystaw jedną właściwość <code>stan</code> lub kilka jasno nazwanych właściwości pochodnych."),
            note("Model widoku nie jest modelem danych", "QAbstractItemModel opisuje kolekcję dla widoków list i tabel. Model widoku formularza opisuje pojedynczy ekran lub przepływ. Możesz mieć oba jednocześnie: model tabeli jako dane i model widoku jako stan ekranu."),
            tip("Zaczynaj od testu modelu", "Model widoku bez Qt Widgets można przetestować w kilka linii. To szybki sposób sprawdzenia walidacji, przejść stanów i emisji sygnałów, zanim dotkniesz interfejsu."),
            warn("Nie wiąż modelu widoku z konkretnym widokiem. Jeśli zawiera wskaźnik do QLabel lub QQuickItem, traci przenośność i staje się trudny do testowania. Komunikuj się właściwościami i sygnałami."),
            exercise("Ekran logowania", "Zbuduj model widoku z polami użytkownik i hasło, flagą poprawności, komunikatem błędu i metodą zaloguj. Podłącz go do prostego formularza. Wszystkie reguły walidacji umieść w modelu, nie w widoku.", "Widok nie zawiera reguł walidacji", "Stan błędu jest jedną właściwością", "Model można przetestować bez GUI")
          ])
        ]
      },
      {
        title: "Skalowanie produktu",
        lessons: [
          l("v8-03", "Wtyczki i rozszerzalność", 55, 60, "QPluginLoader, interfejsy i wersjonowanie bez rozbijania ABI.", [
            lead("Wtyczki pozwalają dodawać funkcje bez przebudowywania całej aplikacji. W Qt mechanizm opiera się na interfejsie zadeklarowanym przez Q_DECLARE_INTERFACE oraz QPluginLoader, który ładuje bibliotekę dynamiczną i tworzy obiekt."),
            p("Aplikacja definiuje kontrakt: czyste klasy interfejsu z metodami wirtualnymi i identyfikatorem IID. Wtyczka implementuje interfejs, eksportuje fabrykę przez Q_PLUGIN_METADATA i linkuje się z Qt. Aplikacja nie musi znać typu konkretnej wtyczki."),
            code("C++", "interfejs wtyczki", `class Eksporter {
public:
    virtual ~Eksporter() = default;
    virtual QString nazwa() const = 0;
    virtual QString rozszerzenie() const = 0;
    virtual bool eksportuj(const Dokument &dokument,
                           const QString &sciezka) = 0;
};

#define Eksporter_iid "pl.firma.Eksporter/1.0"
Q_DECLARE_INTERFACE(Eksporter, Eksporter_iid)

// Wtyczka:
class EksporterPdf final : public QObject, public Eksporter {
    Q_OBJECT
    Q_PLUGIN_METADATA(IID Eksporter_iid FILE "eksporter.json")
    Q_INTERFACES(Eksporter)
public:
    QString nazwa() const override { return "PDF"; }
    QString rozszerzenie() const override { return "pdf"; }
    bool eksportuj(const Dokument &, const QString &) override;
};`),
            h("Ładowanie i weryfikacja"),
            code("C++", "odkrywanie wtyczek", `QDir katalog(QCoreApplication::applicationDirPath() + "/plugins");
for (const QFileInfo &plik : katalog.entryInfoList(QDir::Files)) {
    QPluginLoader loader(plik.absoluteFilePath());
    const QJsonObject meta = loader.metaData()
                                 .value("MetaData").toObject();

    if (auto *eksporter = qobject_cast<Eksporter *>(loader.instance())) {
        qInfo() << "Wtyczka:" << eksporter->nazwa()
                << "wersja:" << meta.value("version").toString();
        // rejestracja w rejestrze eksporterów
    } else {
        qWarning() << "Nie można załadować:" << loader.errorString();
    }
}`),
            list(
              "<strong>Interfejs</strong> — stabilny kontrakt; zmiany łamiące wymagają nowej wersji IID.",
              "<strong>Metadane JSON</strong> — nazwa, wersja, zależności i informacje dla menedżera.",
              "<strong>QPluginLoader</strong> — ładowanie, sprawdzanie błędów, zwalnianie.",
              "<strong>Rejestr</strong> — lista dostępnych rozszerzeń, niezależna od GUI.",
              "<strong>Wersjonowanie</strong> — zgodność ABI i API musi być jawna."
            ),
            note("Wtyczka a bezpieczeństwo", "Wtyczka to kod wykonywany w procesie aplikacji. Nie jest piaskownicą. Ładuj tylko zaufane biblioteki, weryfikuj podpisy lub sumy kontrolne, jeśli dystrybuujesz rozszerzenia od third-party."),
            tip("Zacznij od jednej wtyczki wbudowanej", "Zanim otworzysz ekosystem, zaimplementuj ten sam interfejs jako zwykłą klasę w aplikacji. Sprawdź, czy kontrakt jest wygodny. Dopiero potem przenieś implementację do biblioteki dynamicznej."),
            warn("Nie zmieniaj istniejącego interfejsu wtyczki bez podniesienia wersji. Stara wtyczka może się załadować, ale wywołanie nowej metody wirtualnej skończy się niezdefiniowanym zachowaniem. Używaj nowego IID lub osobnego interfejsu."),
            exercise("Rejestr eksporterów", "Zdefiniuj interfejs eksportera i zaimplementuj dwie wersje: tekstową i JSON. Załaduj je przez QPluginLoader lub jako klasy wbudowane, a następnie pokaż listę w interfejsie. Dodaj obsługę wtyczki, która nie spełnia kontraktu.", "Błąd ładowania jest raportowany", "Aplikacja działa bez żadnej wtyczki", "Wersja interfejsu jest jawna")
          ]),
          l("v8-04", "Tłumaczenia, zasoby i ustawienia", 55, 60, "tr(), lupdate, QTranslator i konfiguracja, która przeżywa aktualizacje.", [
            lead("Aplikacja gotowa do wydania mówi językiem użytkownika, poprawnie skaluje tekst i nie gubi ustawień przy aktualizacji. Internacjonalizacja to nie dodanie kilku tłumaczeń na końcu — to projektowanie tekstów i układu od początku."),
            p("Qt używa <code>tr()</code> do oznaczania tekstów tłumaczalnych. Narzędzie <code>lupdate</code> skanuje źródła i tworzy pliki .ts, a <code>lrelease</code> kompiluje je do .qm. QTranslator ładuje .qm i instaluje w aplikacji. Teksty w QML również podlegają tłumaczeniu przez qsTr()."),
            code("C++", "tłumaczenie w kodzie", `// Tekst oznaczony do tłumaczenia
auto *etykieta = new QLabel(tr("Liczba projektów: %1").arg(liczba));

// Ładowanie tłumaczenia przed utworzeniem okien
QTranslator translator;
if (translator.load(":/i18n/app_pl.qm")) {
    QCoreApplication::installTranslator(&translator);
}

// QML
// Text { text: qsTr("Projekty") }`),
            h("Zasoby i motywy"),
            p("Ikony, tłumaczenia i arkusze stylów najlepiej trzymać w Qt Resource System. Zasoby są wkompilowane, więc aplikacja nie zależy od katalogu roboczego. Motyw można ładować dynamicznie z pliku QSS i przełączać bez restartu."),
            code("CMake", "tłumaczenia w CMake", `qt_add_translations(app
    TS_FILES
        i18n/app_pl.ts
        i18n/app_en.ts
)

# Qt 6 potrafi też generować i osadzać .qm w zasobach`),
            h("Migracje ustawień"),
            p("Ustawienia zapisane przez starszą wersję muszą zostać odczytane przez nowszą. Numeruj schemat i wykonuj migracje po kolei. Nie usuwaj starych kluczy od razu — najpierw odczytaj, przekształć, zapisz nowy format, a dopiero potem wyczyść stare dane. Zapewnij możliwość powrotu do poprzedniej wersji."),
            list(
              "<strong>tr()</strong> — teksty w klasach QObject z Q_OBJECT.",
              "<strong>qsTr()</strong> — teksty w QML.",
              "<strong>QT_TR_NOOP</strong> — tekst oznaczony, ale tłumaczony później.",
              "<strong>QTranslator</strong> — instalacja i przełączanie języka w czasie działania.",
              "<strong>QSettings</strong> — proste preferencje; migracje przez numer wersji."
            ),
            note("Tłumaczenie a liczba mnoga", "Nie sklejaj liczby mnogiej ręcznie. Użyj formy zależnej od liczby i języka, np. tr(\"%n plik(ów)\", nullptr, liczba). Tłumacz może wtedy zastosować właściwą regułę dla swojego języka."),
            tip("Projektuj pod dłuższe teksty", "Niemiecki lub fiński mogą być znacznie dłuższe od polskiego. Unikaj przycisków o stałej szerokości i tekstów, które muszą zmieścić się w jednej linii. Testuj z najdłuższym tłumaczeniem już na etapie layoutu."),
            warn("Nie używaj tr() w konstruktorach statycznych ani w miejscach, w których translator nie jest jeszcze zainstalowany. Tekst zostałby zamrożony w jednym języku. Zainstaluj translator przed tworzeniem interfejsu."),
            exercise("Dwa języki i migracja", "Dodaj do aplikacji tłumaczenie polskie i angielskie oraz przełącznik języka. Następnie zmień format ustawień o jeden klucz i napisz migrację ze starej wersji. Sprawdź, że po aktualizacji ustawienia użytkownika zostają zachowane.", "Teksty są oznaczone tr/qsTr", "Przełączenie języka działa bez restartu", "Migracja nie gubi starych wartości")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: architektura",
      questions: [
        { q: "Po co stosuje się odwrócenie zależności w warstwie domeny?", options: ["Aby przyspieszyć kompilację", "Aby domena nie znała konkretnej infrastruktury i dała się testować bez GUI", "Aby Qt nie wymagało MOC", "Aby usunąć potrzebę CMake"], answer: 1, explain: "Domena zależy od interfejsów, a nie od plików, sieci czy widgetów. Implementacje dostarcza infrastruktura, co ułatwia testy i wymianę." },
        { q: "Czym różni się model widoku od QAbstractItemModel?", options: ["Niczym", "Model widoku opisuje stan ekranu i komendy, a QAbstractItemModel opisuje kolekcję dla widoków", "Model widoku działa tylko w QML", "QAbstractItemModel nie ma sygnałów"], answer: 1, explain: "To różne role. Model danych obsługuje listy i tabele, a model widoku reprezentuje stan i zachowanie konkretnego ekranu." },
        { q: "Co definiuje kontrakt wtyczki Qt?", options: ["Plik QML", "Interfejs z Q_DECLARE_INTERFACE i IID", "Klasa QWidget", "Plik CMake"], answer: 1, explain: "Interfejs i unikalny IID pozwalają aplikacji rozpoznać i bezpiecznie rzutować obiekt wtyczki." },
        { q: "Dlaczego należy unikać stałej szerokości przycisków przy tłumaczeniach?", options: ["Qt nie obsługuje stałych szerokości", "Tłumaczenia mogą być znacznie dłuższe i tekst zostanie ucięty", "Stała szerokość psuje MOC", "To zwiększa liczbę wątków"], answer: 1, explain: "Długość tekstu zależy od języka. Layout powinien uwzględniać dłuższe tłumaczenia, a nie zakładać polską długość." }
      ]
    }
  });
})();
