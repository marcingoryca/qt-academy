/* SIGNAL — kurs 10: Poziom ninja / Ninja level */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "ninja",
    title: b("Qt Ninja", "Qt Ninja"),
    subtitle: b("Meta-object, scena Qt Quick, dostarczanie i decyzje, które zostają na lata.", "Meta-objects, the Qt Quick scene, delivery and decisions that last for years."),
    level: "Zaawansowany",
    hours: 5,
    palette: ["#0b3d2c", "#41cd52"],
    motif: "ninja",
    icon: "trophy",
    description: b(
      "Materiał dla osób, które chcą znać Qt od środka: introspekcja meta-obiektów, własne elementy Qt Quick, pakowanie aplikacji na trzy systemy i zasady projektowania API, które przetrwa kolejne wersje.",
      "For people who want to know Qt from the inside: meta-object introspection, custom Qt Quick items, packaging an application for all three platforms, and API design principles that survive future versions."
    ),
    outcomes: [
      b("Wykorzystujesz meta-object do introspekcji i wywołań dynamicznych.", "You use the meta-object for introspection and dynamic invocation."),
      b("Rozumiesz scenę Qt Quick i koszt bindingów.", "You understand the Qt Quick scene and the cost of bindings."),
      b("Pakujesz i utrzymujesz aplikację Qt w produkcji.", "You package and maintain a Qt application in production.")
    ],
    modules: [
      {
        title: b("Głębia mechanizmów", "Under the hood"),
        lessons: [
          l("v10-01", b("Meta-object bez tajemnic", "Meta-objects demystified"), 60, 60,
            b("QMetaObject, invokeMethod, właściwości dynamiczne i koszt introspekcji.", "QMetaObject, invokeMethod, dynamic properties and the cost of introspection."), [
              lead(b(
                "Meta-object to fundament sygnałów, QML, edytorów właściwości i pluginów. Większość programistów Qt korzysta z niego pośrednio. Poziom ninja zaczyna się wtedy, gdy potrafisz go świadomie użyć — i wiedzieć, kiedy tego nie robić.",
                "The meta-object is the foundation of signals, QML, property editors and plugins. Most Qt developers use it indirectly. The ninja level begins when you can use it deliberately — and know when not to."
              )),
              p(b(
                "Dla każdej klasy z Q_OBJECT MOC generuje statyczny QMetaObject. Zawiera on nazwę klasy, listę metod, sygnałów, slotów, właściwości, enumeracji i informacji klasowych. QObject przechowuje wskaźnik do meta-obiektu swojej klasy, więc w czasie działania można pytać o możliwości obiektu bez znajomości typu w kompilacji.",
                "For every class with Q_OBJECT, MOC generates a static QMetaObject. It holds the class name, the list of methods, signals, slots, properties, enumerations and class info. QObject stores a pointer to its class's meta-object, so at runtime you can ask about an object's capabilities without knowing its type at compile time."
              )),
              code("C++", b("introspekcja", "introspection"), `QObject *obiekt = przycisk;

const QMetaObject *meta = obiekt->metaObject();
qInfo() << "Klasa:" << meta->className();

for (int i = meta->propertyOffset(); i < meta->propertyCount(); ++i) {
    const QMetaProperty prop = meta->property(i);
    qInfo() << prop.name()
            << "=" << prop.read(obiekt)
            << "edytowalna:" << prop.isWritable();
}

// Wywołanie metody po nazwie (składnia Qt 6)
QMetaObject::invokeMethod(obiekt, "setEnabled",
    Q_ARG(bool, false));

// Odczyt właściwości dynamicznej ustawionej przez setProperty
const QVariant stan = obiekt->property("stan");`),
              h(b("Kiedy introspekcja ma sens", "When introspection makes sense")),
              list(
                b("<strong>Serializacja</strong> — zapis i odczyt właściwości bez ręcznej listy pól.", "<strong>Serialisation</strong> — saving and loading properties without a hand-written field list."),
                b("<strong>Edytory właściwości</strong> — generyczne panele dla obiektów QObject.", "<strong>Property editors</strong> — generic panels for QObject instances."),
                b("<strong>Mostki QML</strong> — wywoływanie metod i odczyt właściwości z deklaracji.", "<strong>QML bridges</strong> — calling methods and reading properties from declarations."),
                b("<strong>Wtyczki</strong> — komunikacja przez nazwane metody, gdy typy nie są znane.", "<strong>Plugins</strong> — communication through named methods when types are not known."),
                b("<strong>Testy</strong> — sprawdzanie, czy sygnał został wyemitowany z właściwymi argumentami.", "<strong>Tests</strong> — checking that a signal was emitted with the right arguments.")
              ),
              p(b(
                "Introspekcja jest elastyczna, ale nie darmowa. Wyszukiwanie metody po nazwie, konwersja QVariant i wywołanie przez meta-system są wolniejsze niż bezpośrednie wywołanie funkcji. W gorącej pętli używaj typowanych połączeń i bezpośrednich metod. Introspekcję traktuj jak narzędzie do granic systemu, nie do codziennej logiki.",
                "Introspection is flexible, but it is not free. Looking up a method by name, converting QVariant and calling through the meta-system are slower than a direct function call. In hot loops use typed connections and direct methods. Treat introspection as a tool for system boundaries, not everyday logic."
              )),
              h(b("Właściwości dynamiczne", "Dynamic properties")),
              p(b(
                "<code>setProperty</code> może ustawić właściwość zadeklarowaną w Q_PROPERTY albo dodać właściwość dynamiczną. Dynamiczne właściwości są wygodne dla QSS i metadanych, ale nie są sprawdzane w kompilacji i nie mają typowanego gettera. Nie zastępuj nimi modelu domeny.",
                "<code>setProperty</code> can set a property declared with Q_PROPERTY or add a dynamic property. Dynamic properties are handy for QSS and metadata, but they are not checked at compile time and have no typed getter. Do not use them as a replacement for a domain model."
              )),
              code("C++", b("właściwość dynamiczna i Q_CLASSINFO", "dynamic property and Q_CLASSINFO"), `class Dokument : public QObject {
    Q_OBJECT
    Q_CLASSINFO("author", "zespół aplikacji")
    Q_PROPERTY(QString tytul READ tytul WRITE ustawTytul NOTIFY tytulZmieniony)
public:
    // ...
};

// Meta-informacje klasy
const QMetaObject *meta = Dokument::staticMetaObject;
qInfo() << meta->classInfo(0).value();`),
              note(b("MOC a szablony", "MOC and templates"), b(
                "MOC nie analizuje szablonów w pełni. Klasy szablonowe z Q_OBJECT wymagają ostrożności, a sygnały z parametrami szablonowymi bywają problematyczne. Często lepiej wydzielić nietemplatową klasę bazową z interfejsem QObject.",
                "MOC does not fully parse templates. Template classes with Q_OBJECT need care, and signals with template parameters can be problematic. Often it is better to extract a non-template base class with a QObject interface."
              )),
              tip(b("Używaj QMetaEnum do nazw", "Use QMetaEnum for names"), b(
                "Zamiast ręcznych map enum–string użyj Q_ENUM i QMetaEnum. Otrzymujesz nazwy, konwersję i walidację spójną z meta-systemem, a QML widzi wartości enum bez dodatkowego kodu.",
                "Instead of hand-written enum-to-string maps, use Q_ENUM and QMetaEnum. You get names, conversion and validation consistent with the meta-system, and QML sees the enum values without extra code."
              )),
              warn(b(
                "Nie polegaj na kolejności metod w meta-obiekcie. Między wersjami i kompilatorami może się zmienić. Odwołuj się przez nazwy lub indeksy właściwości, ale nie zakładaj konkretnego układu wewnętrznego.",
                "Do not rely on the order of methods in the meta-object. It can change between versions and compilers. Refer to things by name or property index, but do not assume a specific internal layout."
              )),
              exercise(b("Generator formularza", "Form generator"), b(
                "Napisz funkcję, która dla dowolnego QObject z właściwościami tworzy formularz edycyjny: pole tekstowe dla QString, checkbox dla bool, spinbox dla int. Wykorzystaj QMetaProperty. Sprawdź, że zapis aktualizuje obiekt i emituje właściwe sygnały.",
                "Write a function that builds an edit form for any QObject with properties: a line edit for QString, a checkbox for bool, a spin box for int. Use QMetaProperty. Verify that an edit updates the object and emits the right signals."
              ),
                b("Formularz nie zna konkretnej klasy", "The form does not know the concrete class"),
                b("Typy są mapowane świadomie", "Types are mapped deliberately"),
                b("Brak właściwości tylko do odczytu", "Read-only properties are left out"))
            ]),
          l("v10-02", b("Qt Quick od strony sceny", "Qt Quick from the scene's perspective"), 65, 60,
            b("Scene graph, własny QQuickItem i koszt bindingów w dużej aplikacji.", "The scene graph, a custom QQuickItem and the cost of bindings in a large application."), [
              lead(b(
                "Qt Quick nie jest zestawem widgetów narysowanych w QML. To scena renderowana przez graf sceny, zwykle na GPU. Zrozumienie podziału na wątek GUI i wątek renderowania pozwala pisać szybkie interfejsy i unikać błędów synchronizacji.",
                "Qt Quick is not a set of widgets drawn in QML. It is a scene rendered by the scene graph, usually on the GPU. Understanding the split between the GUI thread and the render thread lets you write fast interfaces and avoid synchronisation bugs."
              )),
              p(b(
                "Elementy QML tworzą drzewo obiektów w wątku GUI. Scena renderowania jest budowana i aktualizowana w osobnym wątku, a dane przekazywane są przez zsynchronizowane struktury. Własny QQuickItem może uczestniczyć w obu światach: logika i właściwości w GUI, przygotowanie geometrii i materiałów w scenie.",
                "QML items form an object tree on the GUI thread. The render scene is built and updated on a separate thread, and data is passed through synchronised structures. A custom QQuickItem can take part in both worlds: logic and properties on the GUI side, geometry and material preparation in the scene."
              )),
              code("C++", b("własny element Qt Quick", "custom Qt Quick item"), `class Wskaznik : public QQuickPaintedItem {
    Q_OBJECT
    QML_ELEMENT
    Q_PROPERTY(qreal wartosc READ wartosc WRITE ustawWartosc NOTIFY wartoscZmieniona)

public:
    qreal wartosc() const { return m_wartosc; }

    void ustawWartosc(qreal v)
    {
        v = qBound(0.0, v, 1.0);
        if (qFuzzyCompare(v, m_wartosc)) return;
        m_wartosc = v;
        update();
        emit wartoscZmieniona();
    }

    void paint(QPainter *painter) override
    {
        painter->setRenderHint(QPainter::Antialiasing);
        const QRectF r = contentsBoundingRect().adjusted(8, 8, -8, -8);
        painter->setPen(QPen(QColor("#d1fae5"), 8));
        painter->drawArc(r, 0, 180 * 16);
        painter->setPen(QPen(QColor("#0e9f6e"), 8));
        painter->drawArc(r, 180 * 16, -180 * 16 * m_wartosc);
    }

signals:
    void wartoscZmieniona();

private:
    qreal m_wartosc = 0.5;
};`),
              p(b(
                "QQuickPaintedItem jest wygodny, gdy chcesz rysować QPainterem, ale każde odświeżenie wymaga tekstury. Dla bardzo wydajnych elementów lepszy jest QQuickItem z własnym QSGNode i materiałem. Wybór zależy od złożoności i częstotliwości aktualizacji.",
                "QQuickPaintedItem is convenient when you want to draw with QPainter, but every repaint requires a texture. For highly performant items, a QQuickItem with its own QSGNode and material is better. The choice depends on complexity and update frequency."
              )),
              h(b("Koszt bindingów", "The cost of bindings")),
              p(b(
                "Każdy binding to zależność, która musi być sprawdzona przy zmianie źródła. W małej scenie to nic. W liście z tysiącami elementów i dziesiątkami bindingów na delegata koszt rośnie. Ograniczaj liczbę bindingów w delegatach, unikaj wiązania ciężkich właściwości i nie twórz pętli zależności.",
                "Every binding is a dependency that must be evaluated when its source changes. In a small scene that is nothing. In a list with thousands of items and dozens of bindings per delegate, the cost grows. Limit the number of bindings in delegates, avoid binding heavy properties and do not create dependency loops."
              )),
              list(
                b("Używaj <code>required property</code> zamiast niejawnych kontekstów.", "Use <code>required property</code> instead of implicit contexts."),
                b("Ładuj ciężkie widoki przez <code>Loader</code> i incubation.", "Load heavy views through <code>Loader</code> and incubation."),
                b("Nie wiąż właściwości, które zmieniają się w każdej klatce, jeśli nie muszą.", "Do not bind properties that change every frame unless they have to."),
                b("Profiluj QML przez narzędzia Qt Creator i qmlprofiler.", "Profile QML with the Qt Creator tools and qmlprofiler."),
                b("Ustawiaj rozmiary delegatów jawnie, jeśli są stałe.", "Set delegate sizes explicitly when they are fixed.")
              ),
              note(b("Wątek renderowania", "The render thread"), b(
                "Nie dotykaj obiektów QML z wątku renderowania bez mechanizmów synchronizacji. Qt udostępnia QQuickWindow::beforeRendering i afterRendering, ale wymagają one zrozumienia cyklu klatki. Własne materiały i węzły powinny być przygotowywane w odpowiednim momencie.",
                "Do not touch QML objects from the render thread without synchronisation mechanisms. Qt provides QQuickWindow::beforeRendering and afterRendering, but they require understanding the frame cycle. Custom materials and nodes should be prepared at the right moment."
              )),
              tip(b("Najpierw uprość scenę", "Simplify the scene first"), b(
                "Zanim napiszesz własny element GPU, sprawdź, czy problemem nie jest zbyt wiele warstw, cieni i efektów. Często usunięcie jednego cienia z delegata daje większy zysk niż optymalizacja paintEvent.",
                "Before you write a custom GPU item, check whether the problem is simply too many layers, shadows and effects. Removing one shadow from a delegate often gains more than optimising paintEvent."
              )),
              warn(b(
                "Nie mieszaj QWidget i Qt Quick w jednym oknie bez planu. Osadzanie QQuickWidget lub QWidget w scenie Quick działa, ale wprowadza dodatkowe koszty i ograniczenia. Wybierz jedną technologię dla danego ekranu.",
                "Do not mix QWidget and Qt Quick in one window without a plan. Embedding QQuickWidget or QWidget in a Quick scene works, but brings extra costs and restrictions. Choose one technology for a given screen."
              )),
              exercise(b("Lista 10 000 elementów", "A list of 10,000 items"), b(
                "Zbuduj ListView z delegatem zawierającym kilka bindingów i sprawdź płynność przewijania. Następnie uprość delegata, ustaw stałą wysokość i usuń zbędne efekty. Porównaj wyniki profilera QML.",
                "Build a ListView with a delegate containing several bindings and check scrolling smoothness. Then simplify the delegate, set a fixed height and remove unnecessary effects. Compare the QML profiler results."
              ),
                b("Delegat jest lekki", "The delegate is lightweight"),
                b("Brak bindingów w pętli", "No bindings in a loop"),
                b("Przewijanie jest płynne", "Scrolling is smooth"))
            ])
        ]
      },
      {
        title: b("Produkcja", "Production"),
        lessons: [
          l("v10-03", b("Dostarczanie aplikacji", "Delivering the application"), 60, 60,
            b("windeployqt, macdeployqt, Linux, wtyczki i licencje.", "windeployqt, macdeployqt, Linux, plugins and licences."), [
              lead(b(
                "Aplikacja działa na Twoim komputerze — to dopiero połowa sukcesu. Wydanie wymaga spakowania bibliotek, wtyczek platformowych, tłumaczeń i zasobów, a także świadomej decyzji licencyjnej.",
                "The application runs on your machine — that is only half the battle. A release requires packaging libraries, platform plugins, translations and resources, as well as a deliberate licensing decision."
              )),
              p(b(
                "Qt na Windows najczęściej wymaga zestawu DLL: Qt6Core, Qt6Gui, Qt6Widgets lub Qt6Quick, wtyczki platformy windows, stylów, obrazów i tłumaczeń. Narzędzie <code>windeployqt</code> analizuje binarkę i kopiuje potrzebne zależności. Na macOS <code>macdeployqt</code> buduje bundle aplikacji. Na Linuksie zależności zwykle rozwiązuje pakiet systemowy lub AppImage.",
                "On Windows, Qt usually needs a set of DLLs: Qt6Core, Qt6Gui, Qt6Widgets or Qt6Quick, the windows platform plugin, styles, image formats and translations. The <code>windeployqt</code> tool analyses the binary and copies the required dependencies. On macOS, <code>macdeployqt</code> builds the application bundle. On Linux, dependencies are usually handled by a system package or an AppImage."
              )),
              code("PowerShell", b("pakowanie Windows", "packaging for Windows"), `# Build release w osobnym katalogu
cmake -S . -B build-release -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build-release

# Deployment do katalogu dist
New-Item -ItemType Directory -Force dist
Copy-Item build-release\app.exe dist
windeployqt --release --no-translations --qmldir src\qml dist\app.exe

# Opcjonalnie: instalator przez Inno Setup, WiX lub MSIX`),
              h(b("CMake install", "CMake install")),
              code("CMake", b("reguły instalacji", "install rules"), `include(GNUInstallDirs)

install(TARGETS app
    RUNTIME DESTINATION \${CMAKE_INSTALL_BINDIR}
    BUNDLE DESTINATION .
)

install(DIRECTORY assets/ DESTINATION \${CMAKE_INSTALL_DATADIR}/app/assets)

qt_generate_deploy_app_script(
    TARGET app
    OUTPUT_SCRIPT deploy_script
    NO_UNSUPPORTED_PLATFORM_ERROR
)
install(SCRIPT \${deploy_script})`),
              p(b(
                "W Qt 6 dostępne są polecenia wspomagające deployment, które generują skrypt instalacyjny. Warto ich używać zamiast ręcznego kopiowania DLL, ponieważ lista zależności zmienia się wraz z modułami i wersjami.",
                "Qt 6 provides deployment helper commands that generate an install script. Use them instead of copying DLLs by hand, because the dependency list changes with modules and versions."
              )),
              h(b("Licencje", "Licences")),
              list(
                b("<strong>LGPLv3</strong> — można używać w aplikacjach zamkniętych, ale trzeba spełnić warunki: dynamiczne linkowanie, informacja o licencji, możliwość podmiany bibliotek.", "<strong>LGPLv3</strong> — usable in closed-source applications, but you must meet the conditions: dynamic linking, a licence notice and the ability to replace the libraries."),
                b("<strong>GPLv3</strong> — aplikacja musi być udostępniona na tej samej licencji; często nie nadaje się do produktu zamkniętego.", "<strong>GPLv3</strong> — the application must be released under the same licence; often unsuitable for a closed-source product."),
                b("<strong>Licencja komercyjna</strong> — dla firm, które nie chcą spełniać warunków LGPL lub potrzebują wsparcia.", "<strong>Commercial licence</strong> — for companies that do not want to meet the LGPL conditions or need support."),
                b("<strong>Moduły dodatkowe</strong> — niektóre mają inne warunki; sprawdź każdy używany moduł.", "<strong>Additional modules</strong> — some have different terms; check every module you use.")
              ),
              note(b("Nie kopiuj DLL bez analizy", "Do not copy DLLs blindly"), b(
                "Ręczne kopiowanie bibliotek Qt często kończy się brakiem wtyczki platformy (windows), przez co aplikacja nie startuje z komunikatem o platform plugin. windeployqt rozwiązuje większość takich problemów, ale warto zrozumieć, co kopiuje.",
                "Copying Qt libraries by hand often ends with a missing platform plugin (windows), so the application fails to start with a platform plugin error. windeployqt solves most of these problems, but it is worth understanding what it copies."
              )),
              tip(b("Testuj na czystym systemie", "Test on a clean system"), b(
                "Maszyna deweloperska ma Qt w PATH i zmienne środowiskowe, których użytkownik nie będzie miał. Uruchom paczkę na czystej maszynie wirtualnej bez Qt. To najszybszy test kompletności.",
                "Your development machine has Qt in PATH and environment variables the user will not have. Run the package on a clean virtual machine without Qt. That is the fastest completeness test."
              )),
              warn(b(
                "Nie zakładaj, że aplikacja będzie działać na starszych systemach bez testów. Wersje Qt mają minimalne wymagania dotyczące Windows, macOS i glibc. Sprawdź macierz wsparcia przed deklaracją zgodności.",
                "Do not assume the application will work on older systems without testing. Qt versions have minimum requirements for Windows, macOS and glibc. Check the support matrix before claiming compatibility."
              )),
              exercise(b("Paczka release", "Release package"), b(
                "Zbuduj aplikację w trybie Release i przygotuj katalog dist z windeployqt lub odpowiednikiem dla swojego systemu. Uruchom ją na maszynie bez zainstalowanego Qt i bez zmiennych środowiskowych. Dodaj wersję pliku i ikonę.",
                "Build the application in Release mode and prepare a dist directory with windeployqt or the equivalent for your system. Run it on a machine without Qt installed and without environment variables. Add a file version and an icon."
              ),
                b("Aplikacja startuje bez Qt w PATH", "The application starts without Qt in PATH"),
                b("Wtyczka platformy jest obecna", "The platform plugin is present"),
                b("Licencje i informacje są dołączone", "Licences and notices are included"))
            ]),
          l("v10-04", b("Qt Ninja: API, jakość i decyzje", "Qt Ninja: APIs, quality and decisions"), 60, 60,
            b("Jak projektować kod Qt, który przetrwa lata i zespół.", "How to design Qt code that survives years and a whole team."), [
              lead(b(
                "Poziom ninja nie polega na znajomości wszystkich klas Qt. Polega na świadomym wyborze granic, prostocie API i umiejętności powiedzenia „tego nie dodawajmy”. Ostatnia lekcja to zbiór zasad, które warto zastosować w każdym projekcie.",
                "The ninja level is not about knowing every Qt class. It is about choosing boundaries deliberately, keeping APIs simple and being able to say “let's not add that”. This final lesson is a set of principles worth applying in every project."
              )),
              p(b(
                "Dobre API Qt jest małe, typowane i trudne do użycia niepoprawnie. Właściwości powinny mieć jasny cykl życia i sygnał notify. Metody powinny przyjmować wartości, które są kopiowalne lub bezpiecznie przekazywane. Klasy powinny mieć jednego właściciela i jedną odpowiedzialność.",
                "A good Qt API is small, typed and hard to misuse. Properties should have a clear lifecycle and a notify signal. Methods should take values that are copyable or safe to pass around. Classes should have a single owner and a single responsibility."
              )),
              h(b("Checklista projektowa", "Design checklist")),
              list(
                b("<strong>Właściciel</strong> — czy wiadomo, kto zniszczy obiekt?", "<strong>Owner</strong> — is it clear who will destroy the object?"),
                b("<strong>Wątki</strong> — w którym wątku wolno wywołać metodę?", "<strong>Threads</strong> — on which thread is it legal to call the method?"),
                b("<strong>Błędy</strong> — czy są reprezentowane jawnie, a nie przez ciche false?", "<strong>Errors</strong> — are they represented explicitly rather than through a silent false?"),
                b("<strong>API</strong> — czy można je użyć bez zaglądania do implementacji?", "<strong>API</strong> — can it be used without looking at the implementation?"),
                b("<strong>Testy</strong> — czy logikę da się sprawdzić bez GUI i sieci?", "<strong>Tests</strong> — can the logic be tested without a GUI or network?"),
                b("<strong>Kompatybilność</strong> — czy zmiana nie łamie ABI wtyczek lub zapisanych danych?", "<strong>Compatibility</strong> — does the change avoid breaking plugin ABIs or stored data?")
              ),
              h(b("Wersjonowanie i ABI", "Versioning and ABI")),
              p(b(
                "Biblioteka Qt ma stabilne ABI w obrębie serii, ale Twoje własne biblioteki i wtyczki mogą je łamać. Dodanie pola do klasy, zmiana kolejności metod wirtualnych lub usunięcie symbolu może wymagać przebudowy wszystkich zależności. Ustal politykę wersji, używaj semver i testuj zgodność starych wtyczek z nową aplikacją.",
                "The Qt library has a stable ABI within a series, but your own libraries and plugins can break it. Adding a field to a class, reordering virtual methods or removing a symbol may require rebuilding every dependent. Establish a versioning policy, use semver and test old plugins against the new application."
              )),
              code("C++", b("stabilne API z PIMPL", "stable API with PIMPL"), `class Eksporter {
public:
    Eksporter();
    ~Eksporter();

    QString nazwa() const;
    bool eksportuj(const Dokument &dokument, const QString &sciezka);

private:
    class Impl;
    std::unique_ptr<Impl> d;
};

// PIMPL ukrywa szczegóły implementacji i zmniejsza zależności
// nagłówka od wewnętrznych typów biblioteki.`),
              h(b("Kultura wydajności", "A culture of performance")),
              p(b(
                "Nie każdy projekt potrzebuje profilowania każdej funkcji. Ale każdy projekt potrzebuje świadomości kosztów: ile obiektów tworzy lista, ile razy odświeża się widok, co dzieje się przy starcie. Zespół powinien mieć wspólne metryki i regularnie je sprawdzać, zamiast reagować dopiero na skargi użytkowników.",
                "Not every project needs every function profiled. But every project needs cost awareness: how many objects a list creates, how often a view repaints, what happens at startup. A team should share metrics and review them regularly instead of reacting only to user complaints."
              )),
              note(b("Testy poza platformą", "Testing outside the platform"), b(
                "To platforma teoretyczna: nie uruchamia testów ani kodu. W prawdziwym projekcie używaj Qt Test lub Catch2 do testów jednostkowych, a testy integracyjne i UI uruchamiaj w CI. Testuj modele, walidację, serializację i logikę wątków bez GUI.",
                "This is a theoretical platform: it does not run tests or code. In a real project, use Qt Test or Catch2 for unit tests, and run integration and UI tests in CI. Test models, validation, serialisation and threading logic without a GUI."
              )),
              tip(b("Zapisuj decyzje", "Record your decisions"), b(
                "Krótki dokument ADR (Architecture Decision Record) z kontekstem, decyzją i konsekwencjami oszczędza godziny dyskusji po roku. Szczególnie przy wyborze widgetów vs QML, modelu własności i strategii wątków.",
                "A short ADR (Architecture Decision Record) with context, decision and consequences saves hours of discussion a year later. Especially when choosing widgets vs QML, the ownership model and the threading strategy."
              )),
              warn(b(
                "Nie dodawaj abstrakcji na zapas. Każda warstwa i interfejs ma koszt. Jeśli nie ma drugiej implementacji ani realnej potrzeby testowej, prosty kod jest lepszy. Architektura ma służyć zmianom, nie wyglądać imponująco na diagramie.",
                "Do not add abstractions speculatively. Every layer and interface has a cost. If there is no second implementation and no real testing need, simple code is better. Architecture should serve change, not look impressive on a diagram."
              )),
              exercise(b("Audyt końcowy", "Final audit"), b(
                "Wybierz własny projekt Qt i przejdź checklistę: właściciel obiektów, wątki, błędy, API, testowalność, kompatybilność. Zapisz trzy największe ryzyka i zaplanuj jedną małą zmianę, która je redukuje. To Twój pierwszy krok na poziomie ninja.",
                "Pick one of your own Qt projects and walk through the checklist: object ownership, threads, errors, API, testability, compatibility. Write down the three biggest risks and plan one small change that reduces them. That is your first step at ninja level."
              ),
                b("Każde ryzyko ma konkretny plan", "Every risk has a concrete plan"),
                b("Zmiana jest mała i mierzalna", "The change is small and measurable"),
                b("Decyzja jest zapisana", "The decision is written down"))
            ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: poziom ninja", "Knowledge check: ninja level"),
      questions: [
        {
          q: b("Kiedy introspekcja meta-object jest złym wyborem?", "When is meta-object introspection a bad choice?"),
          options: [
            b("W edytorach właściwości", "In property editors"),
            b("W gorącej pętli zamiast bezpośredniego wywołania", "In a hot loop instead of a direct call"),
            b("W serializacji konfiguracji", "In configuration serialisation"),
            b("W mostkach QML", "In QML bridges")
          ],
          answer: 1,
          explain: b("Wywołania przez meta-system są elastyczne, ale wolniejsze. W gorącej pętli lepsze są typowane, bezpośrednie wywołania.", "Calls through the meta-system are flexible but slower. In a hot loop, typed direct calls are better.")
        },
        {
          q: b("Czym jest scena Qt Quick?", "What is the Qt Quick scene?"),
          options: [
            b("Drzewem widgetów", "A widget tree"),
            b("Strukturą renderowania budowaną na podstawie elementów QML", "A rendering structure built from QML items"),
            b("Plikiem QSS", "A QSS file"),
            b("Modelem danych", "A data model")
          ],
          answer: 1,
          explain: b("Qt Quick buduje graf sceny na podstawie drzewa elementów QML i renderuje go, zwykle z użyciem GPU.", "Qt Quick builds a scene graph from the QML item tree and renders it, usually with the GPU.")
        },
        {
          q: b("Co robi windeployqt?", "What does windeployqt do?"),
          options: [
            b("Kompiluje projekt", "Compiles the project"),
            b("Kopiuje biblioteki i wtyczki Qt potrzebne do uruchomienia aplikacji", "Copies the Qt libraries and plugins needed to run the application"),
            b("Tłumaczy interfejs", "Translates the interface"),
            b("Tworzy repozytorium Git", "Creates a Git repository")
          ],
          answer: 1,
          explain: b("windeployqt analizuje binarkę i kopiuje zależności Qt, w tym wtyczkę platformy, do katalogu aplikacji.", "windeployqt analyses the binary and copies the Qt dependencies, including the platform plugin, into the application directory.")
        },
        {
          q: b("Dlaczego PIMPL pomaga w utrzymaniu biblioteki?", "Why does PIMPL help maintain a library?"),
          options: [
            b("Przyspiesza kompilację QML", "It speeds up QML compilation"),
            b("Ukrywa szczegóły implementacji i zmniejsza zależności nagłówka", "It hides implementation details and reduces header dependencies"),
            b("Zastępuje MOC", "It replaces MOC"),
            b("Automatycznie wersjonuje API", "It automatically versions the API")
          ],
          answer: 1,
          explain: b("PIMPL przenosi prywatne pola do pliku implementacji, ogranicza zależności nagłówka i pomaga stabilizować ABI.", "PIMPL moves private fields into the implementation file, limits header dependencies and helps stabilise the ABI.")
        }
      ]
    }
  });
})();
