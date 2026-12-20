/* SIGNAL — kurs 08: Architektura aplikacji / Application architecture */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "architektura",
    title: b("Architektura aplikacji", "Application architecture"),
    subtitle: b("Warstwy, MVVM, wtyczki i tłumaczenia — Qt w skali projektu.", "Layers, MVVM, plugins and translations — Qt at project scale."),
    level: "Zaawansowany",
    hours: 4,
    palette: ["#475569", "#0ea5e9"],
    motif: "architecture",
    icon: "frame",
    description: b("Projektowanie większej aplikacji Qt: granice warstw, zależności, modele prezentacji, wtyczki, internacjonalizacja i zarządzanie konfiguracją. Kurs uczy decyzji, które po roku nadal pozwalają rozwijać kod.", "Designing a larger Qt application: layer boundaries, dependencies, presentation models, plugins, internationalisation and configuration management. This course teaches the decisions that still let you grow the code a year later."),
    outcomes: [
      b("Rozdzielasz domenę, interfejs i infrastrukturę.", "You separate the domain, the interface and the infrastructure."),
      b("Projektujesz modele prezentacji z myślą o QML i widgetach.", "You design presentation models with both QML and widgets in mind."),
      b("Dodajesz wtyczki, tłumaczenia i migracje ustawień.", "You add plugins, translations and settings migrations.")
    ],
    modules: [
      {
        title: b("Struktura", "Structure"),
        lessons: [
          l("v8-01", b("Warstwy i kierunek zależności", "Layers and the direction of dependencies"), 55, 60, b("Jak nie zamienić aplikacji w jedną wielką klasę okna.", "How not to turn the application into one giant window class."), [
            lead(b("Architektura zaczyna się od pytania, co od czego zależy. Jeśli logika biznesowa zna widgety, a widok zna szczegóły bazy danych, każda zmiana ciągnie za sobą dziesiątki plików. Celem jest odwrócenie tych zależności.", "Architecture starts with the question of what depends on what. If business logic knows about widgets and the view knows database details, every change drags dozens of files along. The goal is to invert those dependencies.")),
            p(b("Podstawowy podział to domena (reguły i pojęcia biznesowe), aplikacja (przypadki użycia, koordynacja) oraz infrastruktura (pliki, sieć, baza, system). Interfejs użytkownika jest kolejną warstwą, która tłumaczy intencje użytkownika na wywołania aplikacji i prezentuje wyniki.", "The basic split is domain (business rules and concepts), application (use cases, coordination) and infrastructure (files, network, database, system). The user interface is another layer that translates user intentions into application calls and presents the results.")),
            h(b("Kierunek zależności", "The direction of dependencies")),
            p(b("Warstwy wewnętrzne nie powinny znać zewnętrznych. Domena nie może include'ować QWidget ani QNetworkAccessManager. Jeśli potrzebuje danych, definiuje interfejs repozytorium, a infrastruktura dostarcza implementację. To odwrócenie zależności pozwala testować logikę bez GUI i sieci.", "Inner layers should not know the outer ones. The domain must not include QWidget or QNetworkAccessManager. If it needs data, it defines a repository interface and the infrastructure supplies the implementation. This inversion of dependencies lets you test the logic without a GUI or a network.")),
            code("C++", b("interfejs repozytorium", "the repository interface"), `class ProjektRepository {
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
            p(b("Warstwa aplikacji otrzymuje interfejs, nie konkretną klasę. W punkcie startowym aplikacji — composition root — tworzysz implementacje i wstrzykujesz je do obiektów. Domena nie wie, czy dane pochodzą z pliku, bazy czy pamięci.", "The application layer receives an interface, not a concrete class. At the application's entry point — the composition root — you create the implementations and inject them into the objects. The domain does not know whether the data comes from a file, a database or memory.")),
            list(
              b("<strong>Domena</strong> — czyste struktury, reguły, walidacja; bez zależności od Qt, jeśli to możliwe.", "<strong>Domain</strong> — plain structures, rules, validation; with no dependency on Qt where possible."),
              b("<strong>Aplikacja</strong> — przypadki użycia, transakcje, koordynacja repozytoriów.", "<strong>Application</strong> — use cases, transactions, coordinating repositories."),
              b("<strong>Infrastruktura</strong> — pliki, HTTP, SQL, QSettings, integracje systemowe.", "<strong>Infrastructure</strong> — files, HTTP, SQL, QSettings, system integrations."),
              b("<strong>Prezentacja</strong> — widgety, QML, modele prezentacji i formatowanie.", "<strong>Presentation</strong> — widgets, QML, presentation models and formatting.")
            ),
            note(b("Nie każdy projekt potrzebuje czterech warstw", "Not every project needs four layers"), b("Małe narzędzie może mieć dwie lub trzy warstwy. Architektura ma obniżać koszt zmian, nie tworzyć ceremonii. Zaczynaj od wyraźnych granic w miejscach, które naprawdę się zmieniają.", "A small tool can get by with two or three layers. Architecture should lower the cost of change, not add ceremony. Start with clear boundaries where things genuinely change.")),
            tip(b("Composition root trzymaj cienki", "Keep the composition root thin"), b("W funkcji main lub w klasie Application komponuj obiekty i przekazuj zależności. Nie twórz globalnych singletonów dla wygody — utrudniają testy i ukrywają cykl życia.", "In the main function or an Application class, compose objects and pass dependencies in. Do not create global singletons for convenience — they make testing harder and hide lifetimes.")),
            warn(b("Globalne singletony z dostępem do wszystkiego są najkrótszą drogą do splątania. Jeśli musisz użyć singletonu, ogranicz go do infrastruktury i wystaw wąski interfejs. Domena nie powinna wołać QSettings bezpośrednio.", "Global singletons with access to everything are the shortest path to a tangled codebase. If you must use a singleton, limit it to infrastructure and expose a narrow interface. The domain should not call QSettings directly.")),
            exercise(b("Mapa zależności", "A dependency map"), b("Weź projekt Qt z kilkoma klasami i narysuj graf zależności między plikami. Zaznacz, gdzie logika biznesowa zna GUI lub I/O. Zaproponuj jeden interfejs, który odwróci najkosztowniejszą zależność.", "Take a Qt project with a few classes and draw a dependency graph between the files. Mark where the business logic knows about the GUI or I/O. Propose one interface that inverts the most expensive dependency."), b("Domena nie zna widgetów", "The domain does not know about widgets"), b("Infrastruktura implementuje interfejs", "The infrastructure implements the interface"), b("Composition root jest w jednym miejscu", "The composition root lives in one place"))
          ]),
          l("v8-02", b("MVVM i modele prezentacji", "MVVM and presentation models"), 60, 60, b("Stan widoku, komendy i walidacja bez logiki w QML i widgetach.", "View state, commands and validation without logic in QML and widgets."), [
            lead(b("Wzorce prezentacyjne różnią się nazwami, ale rozwiązują ten sam problem: oddzielić stan i zachowanie widoku od samego wyglądu. W Qt naturalnym nośnikiem stanu jest QObject z właściwościami i sygnałami.", "Presentation patterns differ in name but solve the same problem: separating the state and behaviour of a view from its appearance. In Qt the natural carrier of state is a QObject with properties and signals.")),
            p(b("W MVC model jest współdzielony przez widoki, a kontroler interpretuje wejście. W MVP prezenter zna widok przez interfejs. W MVVM model widoku wystawia stan i komendy, a widok wiąże się z nim deklaratywnie. Qt łączy elementy wszystkich trzech: modele danych, widoki i modele prezentacji.", "In MVC the model is shared by the views and the controller interprets input. In MVP the presenter knows the view through an interface. In MVVM the view model exposes state and commands, and the view binds to it declaratively. Qt mixes elements of all three: data models, views and presentation models.")),
            code("C++", b("model widoku formularza", "a form view model"), `class FormularzViewModel : public QObject {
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
            h(b("Komendy zamiast wywołań w widoku", "Commands instead of calls in the view")),
            p(b("Zamiast wstawiać logikę do handlera przycisku, wystaw metodę lub komendę w modelu widoku. Widok tylko ją wywołuje. Dzięki temu tę samą logikę można przetestować bez GUI, a QML i widgety mogą korzystać z tego samego modelu.", "Instead of putting logic into a button handler, expose a method or command on the view model. The view only calls it. That way the same logic can be tested without a GUI, and QML and widgets can share the same model.")),
            h(b("Walidacja i stany", "Validation and states")),
            p(b("Model widoku powinien rozróżniać stan pusty, ładowanie, błąd i gotowość. Jeśli widok sam decyduje o widoczności spinnera na podstawie pięciu flag, logika rozjeżdża się między widokami. Wystaw jedną właściwość <code>stan</code> lub kilka jasno nazwanych właściwości pochodnych.", "A view model should distinguish the empty, loading, error and ready states. If the view decides on spinner visibility from five flags, the logic drifts apart between views. Expose a single <code>stan</code> property, or a few clearly named derived properties.")),
            note(b("Model widoku nie jest modelem danych", "A view model is not a data model"), b("QAbstractItemModel opisuje kolekcję dla widoków list i tabel. Model widoku formularza opisuje pojedynczy ekran lub przepływ. Możesz mieć oba jednocześnie: model tabeli jako dane i model widoku jako stan ekranu.", "QAbstractItemModel describes a collection for list and table views. A form view model describes a single screen or flow. You can have both at once: a table model as the data and a view model as the screen state.")),
            tip(b("Zaczynaj od testu modelu", "Start with a test for the model"), b("Model widoku bez Qt Widgets można przetestować w kilka linii. To szybki sposób sprawdzenia walidacji, przejść stanów i emisji sygnałów, zanim dotkniesz interfejsu.", "A view model that does not use Qt Widgets can be tested in a few lines. It is a quick way to check validation, state transitions and signal emissions before you touch the interface.")),
            warn(b("Nie wiąż modelu widoku z konkretnym widokiem. Jeśli zawiera wskaźnik do QLabel lub QQuickItem, traci przenośność i staje się trudny do testowania. Komunikuj się właściwościami i sygnałami.", "Do not couple a view model to a specific view. If it holds a pointer to a QLabel or a QQuickItem, it loses portability and becomes hard to test. Communicate through properties and signals.")),
            exercise(b("Ekran logowania", "A login screen"), b("Zbuduj model widoku z polami użytkownik i hasło, flagą poprawności, komunikatem błędu i metodą zaloguj. Podłącz go do prostego formularza. Wszystkie reguły walidacji umieść w modelu, nie w widoku.", "Build a view model with user and password fields, a validity flag, an error message and a zaloguj method. Wire it to a simple form. Keep all validation rules in the model, not in the view."), b("Widok nie zawiera reguł walidacji", "The view contains no validation rules"), b("Stan błędu jest jedną właściwością", "The error state is a single property"), b("Model można przetestować bez GUI", "The model can be tested without a GUI"))
          ])
        ]
      },
      {
        title: b("Skalowanie produktu", "Scaling the product"),
        lessons: [
          l("v8-03", b("Wtyczki i rozszerzalność", "Plugins and extensibility"), 55, 60, b("QPluginLoader, interfejsy i wersjonowanie bez rozbijania ABI.", "QPluginLoader, interfaces and versioning without breaking the ABI."), [
            lead(b("Wtyczki pozwalają dodawać funkcje bez przebudowywania całej aplikacji. W Qt mechanizm opiera się na interfejsie zadeklarowanym przez Q_DECLARE_INTERFACE oraz QPluginLoader, który ładuje bibliotekę dynamiczną i tworzy obiekt.", "Plugins let you add features without rebuilding the whole application. In Qt the mechanism relies on an interface declared with Q_DECLARE_INTERFACE and on QPluginLoader, which loads a dynamic library and creates the object.")),
            p(b("Aplikacja definiuje kontrakt: czyste klasy interfejsu z metodami wirtualnymi i identyfikatorem IID. Wtyczka implementuje interfejs, eksportuje fabrykę przez Q_PLUGIN_METADATA i linkuje się z Qt. Aplikacja nie musi znać typu konkretnej wtyczki.", "The application defines the contract: plain interface classes with virtual methods and an IID. The plugin implements the interface, exports a factory through Q_PLUGIN_METADATA and links against Qt. The application does not need to know the concrete plugin type.")),
            code("C++", b("interfejs wtyczki", "the plugin interface"), `class Eksporter {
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
            h(b("Ładowanie i weryfikacja", "Loading and verification")),
            code("C++", b("odkrywanie wtyczek", "plugin discovery"), `QDir katalog(QCoreApplication::applicationDirPath() + "/plugins");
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
              b("<strong>Interfejs</strong> — stabilny kontrakt; zmiany łamiące wymagają nowej wersji IID.", "<strong>Interface</strong> — a stable contract; breaking changes require a new IID version."),
              b("<strong>Metadane JSON</strong> — nazwa, wersja, zależności i informacje dla menedżera.", "<strong>JSON metadata</strong> — name, version, dependencies and information for the manager."),
              b("<strong>QPluginLoader</strong> — ładowanie, sprawdzanie błędów, zwalnianie.", "<strong>QPluginLoader</strong> — loading, error checking, unloading."),
              b("<strong>Rejestr</strong> — lista dostępnych rozszerzeń, niezależna od GUI.", "<strong>Registry</strong> — a list of available extensions, independent of the GUI."),
              b("<strong>Wersjonowanie</strong> — zgodność ABI i API musi być jawna.", "<strong>Versioning</strong> — ABI and API compatibility must be explicit.")
            ),
            note(b("Wtyczka a bezpieczeństwo", "Plugins and security"), b("Wtyczka to kod wykonywany w procesie aplikacji. Nie jest piaskownicą. Ładuj tylko zaufane biblioteki, weryfikuj podpisy lub sumy kontrolne, jeśli dystrybuujesz rozszerzenia od third-party.", "A plugin is code running inside the application process. It is not a sandbox. Load only trusted libraries and verify signatures or checksums if you distribute third-party extensions.")),
            tip(b("Zacznij od jednej wtyczki wbudowanej", "Start with one built-in plugin"), b("Zanim otworzysz ekosystem, zaimplementuj ten sam interfejs jako zwykłą klasę w aplikacji. Sprawdź, czy kontrakt jest wygodny. Dopiero potem przenieś implementację do biblioteki dynamicznej.", "Before you open up an ecosystem, implement the same interface as an ordinary class inside the application. Check whether the contract is comfortable to use. Only then move the implementation into a dynamic library.")),
            warn(b("Nie zmieniaj istniejącego interfejsu wtyczki bez podniesienia wersji. Stara wtyczka może się załadować, ale wywołanie nowej metody wirtualnej skończy się niezdefiniowanym zachowaniem. Używaj nowego IID lub osobnego interfejsu.", "Do not change an existing plugin interface without bumping the version. An old plugin may still load, but calling the new virtual method ends in undefined behaviour. Use a new IID or a separate interface.")),
            exercise(b("Rejestr eksporterów", "An exporter registry"), b("Zdefiniuj interfejs eksportera i zaimplementuj dwie wersje: tekstową i JSON. Załaduj je przez QPluginLoader lub jako klasy wbudowane, a następnie pokaż listę w interfejsie. Dodaj obsługę wtyczki, która nie spełnia kontraktu.", "Define an exporter interface and implement two versions: text and JSON. Load them through QPluginLoader or as built-in classes, then show the list in the interface. Add handling for a plugin that does not satisfy the contract."), b("Błąd ładowania jest raportowany", "A load failure is reported"), b("Aplikacja działa bez żadnej wtyczki", "The application works without any plugin"), b("Wersja interfejsu jest jawna", "The interface version is explicit"))
          ]),
          l("v8-04", b("Tłumaczenia, zasoby i ustawienia", "Translations, resources and settings"), 55, 60, b("tr(), lupdate, QTranslator i konfiguracja, która przeżywa aktualizacje.", "tr(), lupdate, QTranslator and configuration that survives updates."), [
            lead(b("Aplikacja gotowa do wydania mówi językiem użytkownika, poprawnie skaluje tekst i nie gubi ustawień przy aktualizacji. Internacjonalizacja to nie dodanie kilku tłumaczeń na końcu — to projektowanie tekstów i układu od początku.", "A release-ready application speaks the user's language, scales text correctly and does not lose settings during an update. Internationalisation is not about adding a few translations at the end — it is about designing text and layout from the start.")),
            p(b("Qt używa <code>tr()</code> do oznaczania tekstów tłumaczalnych. Narzędzie <code>lupdate</code> skanuje źródła i tworzy pliki .ts, a <code>lrelease</code> kompiluje je do .qm. QTranslator ładuje .qm i instaluje w aplikacji. Teksty w QML również podlegają tłumaczeniu przez qsTr().", "Qt uses <code>tr()</code> to mark translatable text. The <code>lupdate</code> tool scans the sources and creates .ts files, and <code>lrelease</code> compiles them into .qm files. QTranslator loads a .qm file and installs it in the application. Text in QML is translated as well, through qsTr().")),
            code("C++", b("tłumaczenie w kodzie", "translation in code"), `// Tekst oznaczony do tłumaczenia
auto *etykieta = new QLabel(tr("Liczba projektów: %1").arg(liczba));

// Ładowanie tłumaczenia przed utworzeniem okien
QTranslator translator;
if (translator.load(":/i18n/app_pl.qm")) {
    QCoreApplication::installTranslator(&translator);
}

// QML
// Text { text: qsTr("Projekty") }`),
            h(b("Zasoby i motywy", "Resources and themes")),
            p(b("Ikony, tłumaczenia i arkusze stylów najlepiej trzymać w Qt Resource System. Zasoby są wkompilowane, więc aplikacja nie zależy od katalogu roboczego. Motyw można ładować dynamicznie z pliku QSS i przełączać bez restartu.", "Icons, translations and style sheets are best kept in the Qt Resource System. Resources are compiled in, so the application does not depend on the working directory. A theme can be loaded dynamically from a QSS file and switched without a restart.")),
            code("CMake", b("tłumaczenia w CMake", "translations in CMake"), `qt_add_translations(app
    TS_FILES
        i18n/app_pl.ts
        i18n/app_en.ts
)

# Qt 6 potrafi też generować i osadzać .qm w zasobach`),
            h(b("Migracje ustawień", "Settings migrations")),
            p(b("Ustawienia zapisane przez starszą wersję muszą zostać odczytane przez nowszą. Numeruj schemat i wykonuj migracje po kolei. Nie usuwaj starych kluczy od razu — najpierw odczytaj, przekształć, zapisz nowy format, a dopiero potem wyczyść stare dane. Zapewnij możliwość powrotu do poprzedniej wersji.", "Settings written by an older version must be readable by a newer one. Number the schema and run migrations one after another. Do not delete old keys right away — first read, transform and write the new format, and only then clean up the old data. Make it possible to roll back to the previous version.")),
            list(
              b("<strong>tr()</strong> — teksty w klasach QObject z Q_OBJECT.", "<strong>tr()</strong> — text in QObject classes with Q_OBJECT."),
              b("<strong>qsTr()</strong> — teksty w QML.", "<strong>qsTr()</strong> — text in QML."),
              b("<strong>QT_TR_NOOP</strong> — tekst oznaczony, ale tłumaczony później.", "<strong>QT_TR_NOOP</strong> — text marked now but translated later."),
              b("<strong>QTranslator</strong> — instalacja i przełączanie języka w czasie działania.", "<strong>QTranslator</strong> — installing and switching language at runtime."),
              b("<strong>QSettings</strong> — proste preferencje; migracje przez numer wersji.", "<strong>QSettings</strong> — simple preferences; migrations driven by a version number.")
            ),
            note(b("Tłumaczenie a liczba mnoga", "Translation and plurals"), b("Nie sklejaj liczby mnogiej ręcznie. Użyj formy zależnej od liczby i języka, np. tr(\"%n plik(ów)\", nullptr, liczba). Tłumacz może wtedy zastosować właściwą regułę dla swojego języka.", "Do not assemble plurals by hand. Use a form that depends on the count and the language, e.g. tr(\"%n plik(ów)\", nullptr, liczba). The translator can then apply the correct rule for their language.")),
            tip(b("Projektuj pod dłuższe teksty", "Design for longer text"), b("Niemiecki lub fiński mogą być znacznie dłuższe od polskiego. Unikaj przycisków o stałej szerokości i tekstów, które muszą zmieścić się w jednej linii. Testuj z najdłuższym tłumaczeniem już na etapie layoutu.", "German or Finnish can be much longer than Polish. Avoid fixed-width buttons and text that has to fit on a single line. Test with the longest translation already at the layout stage.")),
            warn(b("Nie używaj tr() w konstruktorach statycznych ani w miejscach, w których translator nie jest jeszcze zainstalowany. Tekst zostałby zamrożony w jednym języku. Zainstaluj translator przed tworzeniem interfejsu.", "Do not use tr() in static constructors or anywhere the translator is not installed yet. The text would be frozen in a single language. Install the translator before building the interface.")),
            exercise(b("Dwa języki i migracja", "Two languages and a migration"), b("Dodaj do aplikacji tłumaczenie polskie i angielskie oraz przełącznik języka. Następnie zmień format ustawień o jeden klucz i napisz migrację ze starej wersji. Sprawdź, że po aktualizacji ustawienia użytkownika zostają zachowane.", "Add Polish and English translations plus a language switch to the application. Then change the settings format by one key and write a migration from the old version. Verify that the user's settings survive the update."), b("Teksty są oznaczone tr/qsTr", "Text is marked with tr/qsTr"), b("Przełączenie języka działa bez restartu", "Switching the language works without a restart"), b("Migracja nie gubi starych wartości", "The migration does not lose old values"))
          ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: architektura", "Knowledge check: architecture"),
      questions: [
        { q: b("Po co stosuje się odwrócenie zależności w warstwie domeny?", "Why apply dependency inversion in the domain layer?"), options: [b("Aby przyspieszyć kompilację", "To speed up compilation"), b("Aby domena nie znała konkretnej infrastruktury i dała się testować bez GUI", "So the domain does not know the concrete infrastructure and can be tested without a GUI"), b("Aby Qt nie wymagało MOC", "So Qt does not need MOC"), b("Aby usunąć potrzebę CMake", "To remove the need for CMake")], answer: 1, explain: b("Domena zależy od interfejsów, a nie od plików, sieci czy widgetów. Implementacje dostarcza infrastruktura, co ułatwia testy i wymianę.", "The domain depends on interfaces, not on files, network or widgets. The infrastructure supplies the implementations, which makes testing and swapping easier.") },
        { q: b("Czym różni się model widoku od QAbstractItemModel?", "How does a view model differ from QAbstractItemModel?"), options: [b("Niczym", "It does not"), b("Model widoku opisuje stan ekranu i komendy, a QAbstractItemModel opisuje kolekcję dla widoków", "A view model describes screen state and commands, while QAbstractItemModel describes a collection for views"), b("Model widoku działa tylko w QML", "A view model only works in QML"), b("QAbstractItemModel nie ma sygnałów", "QAbstractItemModel has no signals")], answer: 1, explain: b("To różne role. Model danych obsługuje listy i tabele, a model widoku reprezentuje stan i zachowanie konkretnego ekranu.", "They play different roles. A data model serves lists and tables, while a view model represents the state and behaviour of a specific screen.") },
        { q: b("Co definiuje kontrakt wtyczki Qt?", "What defines a Qt plugin contract?"), options: [b("Plik QML", "A QML file"), b("Interfejs z Q_DECLARE_INTERFACE i IID", "An interface with Q_DECLARE_INTERFACE and an IID"), b("Klasa QWidget", "A QWidget class"), b("Plik CMake", "A CMake file")], answer: 1, explain: b("Interfejs i unikalny IID pozwalają aplikacji rozpoznać i bezpiecznie rzutować obiekt wtyczki.", "The interface and a unique IID let the application recognise and safely cast the plugin object.") },
        { q: b("Dlaczego należy unikać stałej szerokości przycisków przy tłumaczeniach?", "Why avoid fixed button widths when translating?"), options: [b("Qt nie obsługuje stałych szerokości", "Qt does not support fixed widths"), b("Tłumaczenia mogą być znacznie dłuższe i tekst zostanie ucięty", "Translations can be much longer and the text gets clipped"), b("Stała szerokość psuje MOC", "A fixed width breaks MOC"), b("To zwiększa liczbę wątków", "It increases the number of threads")], answer: 1, explain: b("Długość tekstu zależy od języka. Layout powinien uwzględniać dłuższe tłumaczenia, a nie zakładać polską długość.", "Text length depends on the language. A layout should accommodate longer translations instead of assuming Polish lengths.") }
      ]
    }
  });
})();
