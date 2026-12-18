/* SIGNAL — kurs 10: Poziom ninja */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "ninja",
    title: "Qt Ninja",
    subtitle: "Meta-object, scena Qt Quick, dostarczanie i decyzje, które zostają na lata.",
    level: "Zaawansowany",
    hours: 5,
    palette: ["#0b3d2c", "#41cd52"],
    motif: "ninja",
    icon: "trophy",
    description: "Materiał dla osób, które chcą znać Qt od środka: introspekcja meta-obiektów, własne elementy Qt Quick, pakowanie aplikacji na trzy systemy i zasady projektowania API, które przetrwa kolejne wersje.",
    outcomes: [
      "Wykorzystujesz meta-object do introspekcji i wywołań dynamicznych.",
      "Rozumiesz scenę Qt Quick i koszt bindingów.",
      "Pakujesz i utrzymujesz aplikację Qt w produkcji."
    ],
    modules: [
      {
        title: "Głębia mechanizmów",
        lessons: [
          l("v10-01", "Meta-object bez tajemnic", 60, 60, "QMetaObject, invokeMethod, właściwości dynamiczne i koszt introspekcji.", [
            lead("Meta-object to fundament sygnałów, QML, edytorów właściwości i pluginów. Większość programistów Qt korzysta z niego pośrednio. Poziom ninja zaczyna się wtedy, gdy potrafisz go świadomie użyć — i wiedzieć, kiedy tego nie robić."),
            p("Dla każdej klasy z Q_OBJECT MOC generuje statyczny QMetaObject. Zawiera on nazwę klasy, listę metod, sygnałów, slotów, właściwości, enumeracji i informacji klasowych. QObject przechowuje wskaźnik do meta-obiektu swojej klasy, więc w czasie działania można pytać o możliwości obiektu bez znajomości typu w kompilacji."),
            code("C++", "introspekcja", `QObject *obiekt = przycisk;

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
            h("Kiedy introspekcja ma sens"),
            list(
              "<strong>Serializacja</strong> — zapis i odczyt właściwości bez ręcznej listy pól.",
              "<strong>Edytory właściwości</strong> — generyczne panele dla obiektów QObject.",
              "<strong>Mostki QML</strong> — wywoływanie metod i odczyt właściwości z deklaracji.",
              "<strong>Wtyczki</strong> — komunikacja przez nazwane metody, gdy typy nie są znane.",
              "<strong>Testy</strong> — sprawdzanie, czy sygnał został wyemitowany z właściwymi argumentami."
            ),
            p("Introspekcja jest elastyczna, ale nie darmowa. Wyszukiwanie metody po nazwie, konwersja QVariant i wywołanie przez meta-system są wolniejsze niż bezpośrednie wywołanie funkcji. W gorącej pętli używaj typowanych połączeń i bezpośrednich metod. Introspekcję traktuj jak narzędzie do granic systemu, nie do codziennej logiki."),
            h("Właściwości dynamiczne"),
            p("<code>setProperty</code> może ustawić właściwość zadeklarowaną w Q_PROPERTY albo dodać właściwość dynamiczną. Dynamiczne właściwości są wygodne dla QSS i metadanych, ale nie są sprawdzane w kompilacji i nie mają typowanego gettera. Nie zastępuj nimi modelu domeny."),
            code("C++", "właściwość dynamiczna i Q_CLASSINFO", `class Dokument : public QObject {
    Q_OBJECT
    Q_CLASSINFO("author", "zespół aplikacji")
    Q_PROPERTY(QString tytul READ tytul WRITE ustawTytul NOTIFY tytulZmieniony)
public:
    // ...
};

// Meta-informacje klasy
const QMetaObject *meta = Dokument::staticMetaObject;
qInfo() << meta->classInfo(0).value();`),
            note("MOC a szablony", "MOC nie analizuje szablonów w pełni. Klasy szablonowe z Q_OBJECT wymagają ostrożności, a sygnały z parametrami szablonowymi bywają problematyczne. Często lepiej wydzielić nietemplatową klasę bazową z interfejsem QObject."),
            tip("Używaj QMetaEnum do nazw", "Zamiast ręcznych map enum–string użyj Q_ENUM i QMetaEnum. Otrzymujesz nazwy, konwersję i walidację spójną z meta-systemem, a QML widzi wartości enum bez dodatkowego kodu."),
            warn("Nie polegaj na kolejności metod w meta-obiekcie. Między wersjami i kompilatorami może się zmienić. Odwołuj się przez nazwy lub indeksy właściwości, ale nie zakładaj konkretnego układu wewnętrznego."),
            exercise("Generator formularza", "Napisz funkcję, która dla dowolnego QObject z właściwościami tworzy formularz edycyjny: pole tekstowe dla QString, checkbox dla bool, spinbox dla int. Wykorzystaj QMetaProperty. Sprawdź, że zapis aktualizuje obiekt i emituje właściwe sygnały.", "Formularz nie zna konkretnej klasy", "Typy są mapowane świadomie", "Brak właściwości tylko do odczytu")
          ]),
          l("v10-02", "Qt Quick od strony sceny", 65, 60, "Scene graph, własny QQuickItem i koszt bindingów w dużej aplikacji.", [
            lead("Qt Quick nie jest zestawem widgetów narysowanych w QML. To scena renderowana przez graf sceny, zwykle na GPU. Zrozumienie podziału na wątek GUI i wątek renderowania pozwala pisać szybkie interfejsy i unikać błędów synchronizacji."),
            p("Elementy QML tworzą drzewo obiektów w wątku GUI. Scena renderowania jest budowana i aktualizowana w osobnym wątku, a dane przekazywane są przez zsynchronizowane struktury. Własny QQuickItem może uczestniczyć w obu światach: logika i właściwości w GUI, przygotowanie geometrii i materiałów w scenie."),
            code("C++", "własny element Qt Quick", `class Wskaznik : public QQuickPaintedItem {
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
            p("QQuickPaintedItem jest wygodny, gdy chcesz rysować QPainterem, ale każde odświeżenie wymaga tekstury. Dla bardzo wydajnych elementów lepszy jest QQuickItem z własnym QSGNode i materiałem. Wybór zależy od złożoności i częstotliwości aktualizacji."),
            h("Koszt bindingów"),
            p("Każdy binding to zależność, która musi być sprawdzona przy zmianie źródła. W małej scenie to nic. W liście z tysiącami elementów i dziesiątkami bindingów na delegata koszt rośnie. Ograniczaj liczbę bindingów w delegatach, unikaj wiązania ciężkich właściwości i nie twórz pętli zależności."),
            list(
              "Używaj <code>required property</code> zamiast niejawnych kontekstów.",
              "Ładuj ciężkie widoki przez <code>Loader</code> i incubation.",
              "Nie wiąż właściwości, które zmieniają się w każdej klatce, jeśli nie muszą.",
              "Profiluj QML przez narzędzia Qt Creator i qmlprofiler.",
              "Ustawiaj rozmiary delegatów jawnie, jeśli są stałe."
            ),
            note("Wątek renderowania", "Nie dotykaj obiektów QML z wątku renderowania bez mechanizmów synchronizacji. Qt udostępnia QQuickWindow::beforeRendering i afterRendering, ale wymagają one zrozumienia cyklu klatki. Własne materiały i węzły powinny być przygotowywane w odpowiednim momencie."),
            tip("Najpierw uprość scenę", "Zanim napiszesz własny element GPU, sprawdź, czy problemem nie jest zbyt wiele warstw, cieni i efektów. Często usunięcie jednego cienia z delegata daje większy zysk niż optymalizacja paintEvent."),
            warn("Nie mieszaj QWidget i Qt Quick w jednym oknie bez planu. Osadzanie QQuickWidget lub QWidget w scenie Quick działa, ale wprowadza dodatkowe koszty i ograniczenia. Wybierz jedną technologię dla danego ekranu."),
            exercise("Lista 10 000 elementów", "Zbuduj ListView z delegatem zawierającym kilka bindingów i sprawdź płynność przewijania. Następnie uprość delegata, ustaw stałą wysokość i usuń zbędne efekty. Porównaj wyniki profilera QML.", "Delegat jest lekki", "Brak bindingów w pętli", "Przewijanie jest płynne")
          ])
        ]
      },
      {
        title: "Produkcja",
        lessons: [
          l("v10-03", "Dostarczanie aplikacji", 60, 60, "windeployqt, macdeployqt, Linux, wtyczki i licencje.", [
            lead("Aplikacja działa na Twoim komputerze — to dopiero połowa sukcesu. Wydanie wymaga spakowania bibliotek, wtyczek platformowych, tłumaczeń i zasobów, a także świadomej decyzji licencyjnej."),
            p("Qt na Windows najczęściej wymaga zestawu DLL: Qt6Core, Qt6Gui, Qt6Widgets lub Qt6Quick, wtyczki platformy windows, stylów, obrazów i tłumaczeń. Narzędzie <code>windeployqt</code> analizuje binarkę i kopiuje potrzebne zależności. Na macOS <code>macdeployqt</code> buduje bundle aplikacji. Na Linuksie zależności zwykle rozwiązuje pakiet systemowy lub AppImage."),
            code("PowerShell", "pakowanie Windows", `# Build release w osobnym katalogu
cmake -S . -B build-release -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build-release

# Deployment do katalogu dist
New-Item -ItemType Directory -Force dist
Copy-Item build-release\app.exe dist
windeployqt --release --no-translations --qmldir src\qml dist\app.exe

# Opcjonalnie: instalator przez Inno Setup, WiX lub MSIX`),
            h("CMake install"),
            code("CMake", "reguły instalacji", `include(GNUInstallDirs)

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
            p("W Qt 6 dostępne są polecenia wspomagające deployment, które generują skrypt instalacyjny. Warto ich używać zamiast ręcznego kopiowania DLL, ponieważ lista zależności zmienia się wraz z modułami i wersjami."),
            h("Licencje"),
            list(
              "<strong>LGPLv3</strong> — można używać w aplikacjach zamkniętych, ale trzeba spełnić warunki: dynamiczne linkowanie, informacja o licencji, możliwość podmiany bibliotek.",
              "<strong>GPLv3</strong> — aplikacja musi być udostępniona na tej samej licencji; często nie nadaje się do produktu zamkniętego.",
              "<strong>Licencja komercyjna</strong> — dla firm, które nie chcą spełniać warunków LGPL lub potrzebują wsparcia.",
              "<strong>Moduły dodatkowe</strong> — niektóre mają inne warunki; sprawdź każdy używany moduł."
            ),
            note("Nie kopiuj DLL bez analizy", "Ręczne kopiowanie bibliotek Qt często kończy się brakiem wtyczki platformy (windows), przez co aplikacja nie startuje z komunikatem o platform plugin. windeployqt rozwiązuje większość takich problemów, ale warto zrozumieć, co kopiuje."),
            tip("Testuj na czystym systemie", "Maszyna deweloperska ma Qt w PATH i zmienne środowiskowe, których użytkownik nie będzie miał. Uruchom paczkę na czystej maszynie wirtualnej bez Qt. To najszybszy test kompletności."),
            warn("Nie zakładaj, że aplikacja będzie działać na starszych systemach bez testów. Wersje Qt mają minimalne wymagania dotyczące Windows, macOS i glibc. Sprawdź macierz wsparcia przed deklaracją zgodności."),
            exercise("Paczka release", "Zbuduj aplikację w trybie Release i przygotuj katalog dist z windeployqt lub odpowiednikiem dla swojego systemu. Uruchom ją na maszynie bez zainstalowanego Qt i bez zmiennych środowiskowych. Dodaj wersję pliku i ikonę.", "Aplikacja startuje bez Qt w PATH", "Wtyczka platformy jest obecna", "Licencje i informacje są dołączone")
          ]),
          l("v10-04", "Qt Ninja: API, jakość i decyzje", 60, 60, "Jak projektować kod Qt, który przetrwa lata i zespół.", [
            lead("Poziom ninja nie polega na znajomości wszystkich klas Qt. Polega na świadomym wyborze granic, prostocie API i umiejętności powiedzenia „tego nie dodawajmy”. Ostatnia lekcja to zbiór zasad, które warto zastosować w każdym projekcie."),
            p("Dobre API Qt jest małe, typowane i trudne do użycia niepoprawnie. Właściwości powinny mieć jasny cykl życia i sygnał notify. Metody powinny przyjmować wartości, które są kopiowalne lub bezpiecznie przekazywane. Klasy powinny mieć jednego właściciela i jedną odpowiedzialność."),
            h("Checklista projektowa"),
            list(
              "<strong>Właściciel</strong> — czy wiadomo, kto zniszczy obiekt?",
              "<strong>Wątki</strong> — w którym wątku wolno wywołać metodę?",
              "<strong>Błędy</strong> — czy są reprezentowane jawnie, a nie przez ciche false?",
              "<strong>API</strong> — czy można je użyć bez zaglądania do implementacji?",
              "<strong>Testy</strong> — czy logikę da się sprawdzić bez GUI i sieci?",
              "<strong>Kompatybilność</strong> — czy zmiana nie łamie ABI wtyczek lub zapisanych danych?"
            ),
            h("Wersjonowanie i ABI"),
            p("Biblioteka Qt ma stabilne ABI w obrębie serii, ale Twoje własne biblioteki i wtyczki mogą je łamać. Dodanie pola do klasy, zmiana kolejności metod wirtualnych lub usunięcie symbolu może wymagać przebudowy wszystkich zależności. Ustal politykę wersji, używaj semver i testuj zgodność starych wtyczek z nową aplikacją."),
            code("C++", "stabilne API z PIMPL", `class Eksporter {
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
            h("Kultura wydajności"),
            p("Nie każdy projekt potrzebuje profilowania każdej funkcji. Ale każdy projekt potrzebuje świadomości kosztów: ile obiektów tworzy lista, ile razy odświeża się widok, co dzieje się przy starcie. Zespół powinien mieć wspólne metryki i regularnie je sprawdzać, zamiast reagować dopiero na skargi użytkowników."),
            note("Testy poza platformą", "To platforma teoretyczna: nie uruchamia testów ani kodu. W prawdziwym projekcie używaj Qt Test lub Catch2 do testów jednostkowych, a testy integracyjne i UI uruchamiaj w CI. Testuj modele, walidację, serializację i logikę wątków bez GUI."),
            tip("Zapisuj decyzje", "Krótki dokument ADR (Architecture Decision Record) z kontekstem, decyzją i konsekwencjami oszczędza godziny dyskusji po roku. Szczególnie przy wyborze widgetów vs QML, modelu własności i strategii wątków."),
            warn("Nie dodawaj abstrakcji na zapas. Każda warstwa i interfejs ma koszt. Jeśli nie ma drugiej implementacji ani realnej potrzeby testowej, prosty kod jest lepszy. Architektura ma służyć zmianom, nie wyglądać imponująco na diagramie."),
            exercise("Audyt końcowy", "Wybierz własny projekt Qt i przejdź checklistę: właściciel obiektów, wątki, błędy, API, testowalność, kompatybilność. Zapisz trzy największe ryzyka i zaplanuj jedną małą zmianę, która je redukuje. To Twój pierwszy krok na poziomie ninja.", "Każde ryzyko ma konkretny plan", "Zmiana jest mała i mierzalna", "Decyzja jest zapisana")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: poziom ninja",
      questions: [
        { q: "Kiedy introspekcja meta-object jest złym wyborem?", options: ["W edytorach właściwości", "W gorącej pętli zamiast bezpośredniego wywołania", "W serializacji konfiguracji", "W mostkach QML"], answer: 1, explain: "Wywołania przez meta-system są elastyczne, ale wolniejsze. W gorącej pętli lepsze są typowane, bezpośrednie wywołania." },
        { q: "Czym jest scena Qt Quick?", options: ["Drzewem widgetów", "Strukturą renderowania budowaną na podstawie elementów QML", "Plikiem QSS", "Modelem danych"], answer: 1, explain: "Qt Quick buduje graf sceny na podstawie drzewa elementów QML i renderuje go, zwykle z użyciem GPU." },
        { q: "Co robi windeployqt?", options: ["Kompiluje projekt", "Kopiuje biblioteki i wtyczki Qt potrzebne do uruchomienia aplikacji", "Tłumaczy interfejs", "Tworzy repozytorium Git"], answer: 1, explain: "windeployqt analizuje binarkę i kopiuje zależności Qt, w tym wtyczkę platformy, do katalogu aplikacji." },
        { q: "Dlaczego PIMPL pomaga w utrzymaniu biblioteki?", options: ["Przyspiesza kompilację QML", "Ukrywa szczegóły implementacji i zmniejsza zależności nagłówka", "Zastępuje MOC", "Automatycznie wersjonuje API"], answer: 1, explain: "PIMPL przenosi prywatne pola do pliku implementacji, ogranicza zależności nagłówka i pomaga stabilizować ABI." }
      ]
    }
  });
})();
