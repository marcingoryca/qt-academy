/* SIGNAL — kurs 09: Wydajność i diagnostyka / Performance and diagnostics */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "wydajnosc",
    title: b("Wydajność i diagnostyka", "Performance and diagnostics"),
    subtitle: b("Profilowanie, responsywność, pamięć i logowanie bez zgadywania.", "Profiling, responsiveness, memory and logging without guesswork."),
    level: "Zaawansowany",
    hours: 4,
    palette: ["#16a34a", "#f59e0b"],
    motif: "performance",
    icon: "zap",
    description: b(
      "Praktyczna diagnostyka aplikacji Qt: jak znaleźć wąskie gardło, dlaczego interfejs się zacina, gdzie ucieka pamięć i jak zbudować logowanie, które pomaga, a nie zaśmieca. Bez mikrooptymalizacji bez pomiaru.",
      "Practical diagnostics for Qt applications: how to find the bottleneck, why the UI stutters, where memory leaks away and how to build logging that helps instead of adding noise. No micro-optimisation without measurement."
    ),
    outcomes: [
      b("Profilujesz aplikację i interpretujesz wyniki.", "You profile an application and interpret the results."),
      b("Diagnozujesz zacinanie interfejsu i nadmierne odświeżenia.", "You diagnose UI stutter and excessive repaints."),
      b("Wykrywasz wycieki pamięci i budujesz sensowne logowanie.", "You detect memory leaks and build sensible logging.")
    ],
    modules: [
      {
        title: b("Pomiar", "Measurement"),
        lessons: [
          l("v9-01", b("Profilowanie zamiast zgadywania", "Profiling instead of guessing"), 55, 60,
            b("Qt Creator, próbkowanie, instrumentacja i baseline.", "Qt Creator, sampling, instrumentation and baselines."), [
              lead(b(
                "Wydajność zaczyna się od pytania „gdzie naprawdę tracimy czas?”, a nie „co można zoptymalizować?”. Bez pomiaru większość optymalizacji trafia w miejsca, które nie mają znaczenia, i zwiększa złożoność kodu.",
                "Performance starts with the question “where are we really losing time?”, not “what can we optimise?”. Without measurement, most optimisations land in places that do not matter and only increase code complexity."
              )),
              p(b(
                "Qt Creator ma wbudowane narzędzia analizy: Profiler (Valgrind/Callgrind na Linuksie), narzędzia Qt Quick, debugger i podgląd zdarzeń. Na Windows i macOS często lepiej sprawdzają się narzędzia systemowe lub zewnętrzne — Visual Studio Profiler, Instruments, perf, Tracy. Ważne jest ustalenie baseline i porównywanie wyników w tych samych warunkach.",
                "Qt Creator ships with analysis tools: Profiler (Valgrind/Callgrind on Linux), Qt Quick tools, the debugger and the event view. On Windows and macOS, system or third-party tools often work better — Visual Studio Profiler, Instruments, perf, Tracy. What matters is establishing a baseline and comparing results under the same conditions."
              )),
              h(b("Rodzaje profilowania", "Types of profiling")),
              list(
                b("<strong>Próbkowanie</strong> — okresowo zapisuje stos wywołań; niski narzut, dobre do ogólnego obrazu.", "<strong>Sampling</strong> — periodically records the call stack; low overhead, good for the big picture."),
                b("<strong>Instrumentacja</strong> — dokładne czasy wybranych funkcji; wymaga zmian w kodzie lub wsparcia kompilatora.", "<strong>Instrumentation</strong> — precise timings of selected functions; requires code changes or compiler support."),
                b("<strong>Analiza alokacji</strong> — pokazuje, gdzie powstaje najwięcej obiektów i gdzie rosną bufory.", "<strong>Allocation analysis</strong> — shows where most objects are created and where buffers grow."),
                b("<strong>Trace Qt Quick</strong> — klatki, bindingi, kompilacja QML i praca sceny.", "<strong>Qt Quick trace</strong> — frames, bindings, QML compilation and scene work.")
              ),
              code("C++", b("punkt pomiarowy", "measurement point"), `#include <QElapsedTimer>

void Okno::odswiezModel()
{
    QElapsedTimer timer;
    timer.start();

    const auto dane = pobierzDane();
    model->ustawDane(dane);

    qCDebug(perfLog) << "Odświeżenie modelu:"
                     << timer.nsecsElapsed() / 1'000'000.0 << "ms"
                     << "rekordów:" << dane.size();
}`),
              p(b(
                "Pojedynczy pomiar nie wystarcza. Zbierz serię, usuń skrajne wartości i porównaj medianę lub percentyl 95. Interfejs może działać dobrze średnio, a mimo to zacinać się przy operacjach, które zdarzają się rzadko. Użytkownik zapamiętuje właśnie te chwile.",
                "A single measurement is not enough. Collect a series, discard outliers and compare the median or the 95th percentile. A UI can be fine on average and still stutter during rare operations. Those are exactly the moments users remember."
              )),
              h(b("Opóźnienie pętli zdarzeń", "Event loop latency")),
              p(b(
                "Responsywność GUI zależy od tego, jak szybko pętla zdarzeń wraca do obsługi wejścia. Jeśli slot trwa 300 ms, użytkownik odczuje zacięcie. Mierz czas między zdarzeniami i szukaj operacji, które blokują wątek GUI. Często to nie „wolny widget”, lecz synchronizacyjne I/O albo obliczenia wykonane w złym miejscu.",
                "GUI responsiveness depends on how quickly the event loop gets back to handling input. If a slot takes 300 ms, the user feels a stutter. Measure the time between events and look for operations that block the GUI thread. Often it is not a “slow widget” but synchronous I/O or computation performed in the wrong place."
              )),
              note(b("Optymalizuj miarę, nie przeczucie", "Optimise the metric, not a hunch"), b(
                "Zdefiniuj metrykę: czas startu, czas otwarcia widoku, liczbę odświeżeń, szczytową pamięć, opóźnienie klatki. Bez metryki nie wiesz, czy zmiana pomogła, czy tylko przesunęła koszt.",
                "Define a metric: startup time, time to open a view, number of repaints, peak memory, frame latency. Without a metric you do not know whether a change helped or merely moved the cost elsewhere."
              )),
              tip(b("Buduj profil release z symbolami", "Build a release profile with symbols"), b(
                "Profilowanie builda debug z pełnymi asercjami i bez optymalizacji daje zafałszowany obraz. Używaj konfiguracji RelWithDebInfo: optymalizacja jak w release, ale z symbolami do analizy.",
                "Profiling a debug build with full assertions and no optimisation gives a distorted picture. Use the RelWithDebInfo configuration: release-like optimisation, but with symbols for analysis."
              )),
              warn(b(
                "Nie optymalizuj na podstawie pojedynczego uruchomienia. Cache, dysk, tło systemu i kompilacja JIT potrafią zmienić wynik o dziesiątki procent. Powtórz pomiar i porównaj rozkład.",
                "Do not optimise based on a single run. Caches, the disk, background system activity and JIT compilation can shift the result by tens of percent. Repeat the measurement and compare distributions."
              )),
              exercise(b("Baseline aplikacji", "Application baseline"), b(
                "Wybierz jeden ekran swojej aplikacji, zmierz czas jego otwarcia i liczbę odświeżeń modelu. Zapisz wyniki w trzech seriach. Następnie zmień jedną rzecz i porównaj. Nie zmieniaj więcej niż jednego czynnika naraz.",
                "Pick one screen in your application, measure how long it takes to open and how many times the model is repainted. Record the results in three runs. Then change one thing and compare. Do not change more than one factor at a time."
              ),
                b("Masz zapisany baseline", "You have a recorded baseline"),
                b("Pomiar jest powtarzalny", "The measurement is repeatable"),
                b("Wniosek opiera się na danych", "The conclusion is based on data"))
            ]),
          l("v9-02", b("Responsywność i koszt interfejsu", "Responsiveness and the cost of the UI"), 60, 60,
            b("Layouty, malowanie, cache i praca, która nie może blokować GUI.", "Layouts, painting, caching and work that must not block the GUI."), [
              lead(b(
                "Interfejs nie jest wolny dlatego, że „Qt jest wolne”. Najczęściej blokuje go logika wykonana w wątku GUI, zbyt częste odświeżenia albo niepotrzebnie duża scena. Każdy z tych powodów ma inne lekarstwo.",
                "A UI is rarely slow because “Qt is slow”. More often it is blocked by logic running on the GUI thread, overly frequent repaints or an unnecessarily large scene. Each of these causes has a different remedy."
              )),
              p(b(
                "Wątek GUI obsługuje zdarzenia, malowanie i większość operacji na widgetach. Każda sekunda spędzona w slocie to sekunda, w której okno nie reaguje. Nawet szybkie operacje, powtarzane tysiące razy, potrafią zdominować klatkę. Dlatego najpierw mierz, potem dziel pracę.",
                "The GUI thread handles events, painting and most widget operations. Every second spent in a slot is a second the window does not respond. Even fast operations repeated thousands of times can dominate a frame. So measure first, then split the work."
              )),
              h(b("Koszt layoutu", "The cost of layout")),
              p(b(
                "Layout przelicza geometrię, gdy zmienia się rozmiar, liczba dzieci lub polityki rozmiaru. Głęboko zagnieżdżone layouty i częste zmiany powodują kaskadowe przeliczenia. Jeśli budujesz dużą listę widgetów, rozważ model/view albo Qt Quick z wirtualizacją zamiast tworzenia tysiąca QWidget.",
                "A layout recalculates geometry whenever the size, child count or size policies change. Deeply nested layouts and frequent changes trigger cascading recalculations. If you are building a long list of widgets, consider model/view or Qt Quick with virtualisation instead of creating a thousand QWidgets."
              )),
              code("C++", b("odroczenie i batchowanie aktualizacji", "deferred and batched updates"), `// Zamiast update() w każdej iteracji pętli:
void Okno::dodajWiele(const QVector<Element> &elementy)
{
    model->beginResetModel();
    model->ustaw(elementy);
    model->endResetModel();

    // Jedno odświeżenie widoku po całej operacji
    widok->update();
}`),
              h(b("Malowanie i cache", "Painting and caching")),
              p(b(
                "Każde wywołanie paintEvent powinno być tanie. Przygotuj dane poza malowaniem, buforuj powtarzalne elementy i unikaj tworzenia QPixmap w środku funkcji. QPixmapCache pomaga przy ikonach i tłach, ale ma limit — nie traktuj go jak nieskończonej pamięci.",
                "Every paintEvent call should be cheap. Prepare data outside painting, cache repeated elements and avoid creating QPixmap objects inside the function. QPixmapCache helps with icons and backgrounds, but it has a limit — do not treat it as infinite memory."
              )),
              list(
                b("Ładuj duże obrazy asynchronicznie i skaluj do rozmiaru wyświetlania.", "Load large images asynchronously and scale them to display size."),
                b("Używaj QPixmapCache dla często rysowanych, niezmiennych elementów.", "Use QPixmapCache for frequently drawn, immutable elements."),
                b("Ogranicz liczbę wywołań update() przez łączenie zmian.", "Reduce the number of update() calls by batching changes."),
                b("Dla skomplikowanych scen rozważ QGraphicsView lub Qt Quick.", "For complex scenes, consider QGraphicsView or Qt Quick."),
                b("Nie blokuj GUI oczekiwaniem na sieć, dysk lub proces.", "Do not block the GUI waiting on the network, disk or a process.")
              ),
              note(b("QPixmapCache", "QPixmapCache"), b(
                "Cache ma globalny limit i może zostać wyczyszczony. Klucz powinien jednoznacznie opisywać obraz, uwzględniając rozmiar i devicePixelRatio. Cache nie zastępuje właściwego zarządzania zasobami.",
                "The cache has a global limit and can be cleared at any time. The key should uniquely describe the image, including size and devicePixelRatio. A cache does not replace proper resource management."
              )),
              tip(b("Testuj na słabym sprzęcie", "Test on weak hardware"), b(
                "Nowoczesna stacja robocza ukrywa problemy. Uruchom aplikację na starszym laptopie, z włączonym skalowaniem i bez akceleracji, jeśli ją wspierasz. To tam ujawniają się realne koszty.",
                "A modern workstation hides problems. Run the application on an older laptop, with scaling enabled and without acceleration if you support it. That is where the real costs show up."
              )),
              warn(b(
                "Wywołanie processEvents w pętli nie czyni aplikacji responsywną. Może wprowadzić ponowne wejście, zniszczyć stan i pogorszyć sytuację. Podziel pracę na etapy i używaj sygnałów zamiast sztucznego oddawania sterowania.",
                "Calling processEvents in a loop does not make an application responsive. It can introduce re-entrancy, corrupt state and make things worse. Split the work into stages and use signals instead of artificially yielding control."
              )),
              exercise(b("Zimny start", "Cold start"), b(
                "Zmierz czas otwarcia ekranu z dużą liczbą elementów. Następnie zastąp tworzenie wszystkich widgetów modelem/view albo odrocz ładowanie ciężkich części. Porównaj czas i zużycie pamięci.",
                "Measure how long a screen with many elements takes to open. Then replace creating all widgets with model/view or defer loading the heavy parts. Compare time and memory usage."
              ),
                b("Start nie blokuje GUI", "Startup does not block the GUI"),
                b("Liczba widgetów spada", "The widget count goes down"),
                b("Pomiar przed i po jest porównywalny", "Before and after measurements are comparable"))
            ])
        ]
      },
      {
        title: b("Pamięć i diagnostyka", "Memory and diagnostics"),
        lessons: [
          l("v9-03", b("Pamięć, współdzielenie i wycieki", "Memory, sharing and leaks"), 60, 60,
            b("Implicit sharing, cykle własności i narzędzia wykrywające wycieki.", "Implicit sharing, ownership cycles and leak-detection tools."), [
              lead(b(
                "Qt oszczędza pamięć dzięki implicit sharing: wiele kopii obiektu może wskazywać na te same dane, dopóki jedna z nich nie zacznie ich modyfikować. To wydajne, ale nie zwalnia z rozumienia własności.",
                "Qt saves memory through implicit sharing: many copies of an object can point to the same data until one of them modifies it. It is efficient, but it does not excuse you from understanding ownership."
              )),
              p(b(
                "QString, QByteArray, QVector i wiele innych typów używa copy-on-write. Skopiowanie obiektu jest tanie, a rzeczywista kopia powstaje przy zapisie. Dlatego przekazywanie QString przez wartość jest normalne i często szybsze niż się wydaje. Uważaj jednak na iteratory i referencje: modyfikacja może spowodować odłączenie danych i unieważnić wskaźniki.",
                "QString, QByteArray, QVector and many other types use copy-on-write. Copying an object is cheap and the real copy is made on write. That is why passing QString by value is normal and often faster than it looks. Beware of iterators and references, though: a modification can detach the data and invalidate pointers."
              )),
              code("C++", b("współdzielenie i odłączenie", "sharing and detaching"), `QString a = "duży tekst";
QString b = a;          // brak kopii danych, wspólny bufor

b[0] = 'D';             // copy-on-write: powstaje nowa kopia
// a nadal zawiera "duży tekst", b zawiera "Duży tekst"

// Referencja do elementu może stać się nieaktualna po modyfikacji,
// która wymusza odłączenie. Uważaj na QString::data() i iteratory.`),
              h(b("Wycieki i cykle", "Leaks and cycles")),
              p(b(
                "QObject z rodzicem jest zwalniany przez drzewo własności. Wyciek pojawia się, gdy obiekt nie ma rodzica i nie jest trzymany przez inteligentny wskaźnik, albo gdy cykl własności nigdy się nie zamyka. QSharedPointer z cyklem (A trzyma B, B trzyma A) nie zwolni pamięci; potrzebny jest słaby wskaźnik lub jawne przerwanie cyklu.",
                "A QObject with a parent is freed by the ownership tree. A leak appears when an object has no parent and is not held by a smart pointer, or when an ownership cycle never closes. A QSharedPointer cycle (A holds B, B holds A) will not free memory; you need a weak pointer or an explicit break in the cycle."
              )),
              list(
                b("<strong>QObject parent</strong> — drzewo własności; dobre dla widgetów i obiektów o wspólnym czasie życia.", "<strong>QObject parent</strong> — ownership tree; good for widgets and objects with a shared lifetime."),
                b("<strong>QSharedPointer</strong> — współdzielona własność; uważaj na cykle.", "<strong>QSharedPointer</strong> — shared ownership; watch out for cycles."),
                b("<strong>QWeakPointer</strong> — obserwacja bez przedłużania życia.", "<strong>QWeakPointer</strong> — observes without extending lifetime."),
                b("<strong>QPointer</strong> — bezpieczny wskaźnik do QObject, zeruje się po zniszczeniu.", "<strong>QPointer</strong> — a safe pointer to QObject that zeroes itself on destruction."),
                b("<strong>std::unique_ptr</strong> — wyłączna własność poza drzewem QObject.", "<strong>std::unique_ptr</strong> — exclusive ownership outside the QObject tree.")
              ),
              h(b("Narzędzia", "Tools")),
              p(b(
                "AddressSanitizer wykrywa użycie po zwolnieniu, podwójne zwolnienie i przepełnienia. Valgrind Massif pokazuje profil sterty, a Heaptrack — alokacje w czasie. W Qt Creator możesz też analizować liczbę obiektów QObject w debuggerze. Na Windows pomocny bywa Application Verifier i Diagnostic Tools w Visual Studio.",
                "AddressSanitizer detects use-after-free, double frees and overflows. Valgrind Massif shows a heap profile, and Heaptrack shows allocations over time. In Qt Creator you can also inspect the number of QObject instances in the debugger. On Windows, Application Verifier and Diagnostic Tools in Visual Studio can help."
              )),
              note(b("Pamięć obrazów", "Image memory"), b(
                "Obraz 4000×3000 w formacie 32-bit zajmuje około 48 MB, nawet jeśli plik na dysku ma 3 MB. Przed wczytaniem sprawdź rozmiar i skaluj do potrzebnego. Cache obrazów bez limitu to częsta przyczyna wysokiego zużycia pamięci.",
                "A 4000×3000 32-bit image takes about 48 MB, even if the file on disk is only 3 MB. Check the dimensions before loading and scale to the size you need. An unbounded image cache is a common cause of high memory use."
              )),
              tip(b("Mierz szczyt, nie tylko średnią", "Measure the peak, not just the average"), b(
                "Aplikacja może średnio zużywać 200 MB, a przy imporcie skakać do 2 GB. Monitoruj szczyt i czas trwania alokacji. Użytkownik odczuje właśnie szczyt, nie średnią.",
                "An application can use 200 MB on average and spike to 2 GB during an import. Monitor the peak and how long the allocation lasts. What the user feels is the peak, not the average."
              )),
              warn(b(
                "Nie mieszaj własności QObject i inteligentnych wskaźników bez jasnej zasady. Obiekt z rodzicem i jednocześnie w unique_ptr zostanie zniszczony dwa razy albo w nieoczekiwanym momencie. Wybierz jednego właściciela.",
                "Do not mix QObject ownership and smart pointers without a clear rule. An object that has a parent and is also held in a unique_ptr will be destroyed twice or at an unexpected moment. Pick a single owner."
              )),
              exercise(b("Polowanie na wyciek", "Leak hunt"), b(
                "Dodaj do aplikacji funkcję tworzącą obiekty QObject bez rodzica w pętli. Uruchom ją pod AddressSanitizer lub Valgrind i znajdź miejsce alokacji. Następnie napraw własność i powtórz pomiar.",
                "Add a function to your application that creates parentless QObject instances in a loop. Run it under AddressSanitizer or Valgrind and find the allocation site. Then fix the ownership and repeat the measurement."
              ),
                b("Narzędzie wskazuje konkretną alokację", "The tool points to a specific allocation"),
                b("Poprawka usuwa wyciek", "The fix removes the leak"),
                b("Brak podwójnego zwolnienia", "There is no double free"))
            ]),
          l("v9-04", b("Logowanie i debugowanie", "Logging and debugging"), 55, 60,
            b("Kategorie, poziomy, asercje i diagnostyka, którą można wysłać użytkownikowi.", "Categories, levels, assertions and diagnostics you can send to the user."), [
              lead(b(
                "Dobre logowanie odpowiada na pytanie „co się stało?” bez debuggera i bez zgadywania. Złe logowanie zaśmieca konsolę, spowalnia aplikację i ujawnia dane, których nie powinno być w plikach.",
                "Good logging answers the question “what happened?” without a debugger and without guesswork. Bad logging clutters the console, slows the application down and exposes data that should never be in the files."
              )),
              p(b(
                "Qt ma własny system logowania z kategoriami i poziomami. <code>qCDebug</code> i <code>qCInfo</code> można włączać i wyłączać przez reguły środowiskowe, a <code>qCWarning</code> i <code>qCCritical</code> powinny być zarezerwowane dla sytuacji naprawdę istotnych. Kategorie pozwalają oddzielić log sieci, modelu, UI i bazy.",
                "Qt has its own logging system with categories and levels. <code>qCDebug</code> and <code>qCInfo</code> can be turned on and off with environment rules, while <code>qCWarning</code> and <code>qCCritical</code> should be reserved for genuinely important situations. Categories let you separate network, model, UI and database logs."
              )),
              code("C++", b("kategoria logowania", "logging category"), `Q_LOGGING_CATEGORY(netLog, "app.net")
Q_LOGGING_CATEGORY(uiLog, "app.ui")

void KlientApi::wyslij(const QUrl &url)
{
    qCDebug(netLog) << "GET" << url.toString();
    // ...
}

// Włączenie tylko kategorii sieci:
// QT_LOGGING_RULES="app.net.debug=true;app.ui.debug=false"`),
              h(b("Asercje i niezmienniki", "Assertions and invariants")),
              p(b(
                "<code>Q_ASSERT</code> dokumentuje założenie, które musi być prawdziwe w buildzie debug. Nie zastępuje obsługi błędów wejścia użytkownika. <code>Q_ASSERT_X</code> pozwala dodać komunikat i lokalizację. W release asercje są wyłączone, więc nie mogą być jedynym mechanizmem walidacji.",
                "<code>Q_ASSERT</code> documents an assumption that must hold in a debug build. It does not replace handling invalid user input. <code>Q_ASSERT_X</code> lets you add a message and a location. Assertions are disabled in release builds, so they cannot be the only validation mechanism."
              )),
              code("C++", b("asercja i log krytyczny", "assertion and critical log"), `void Model::ustawWiersz(int wiersz, const Dane &dane)
{
    Q_ASSERT_X(wiersz >= 0 && wiersz < m_dane.size(),
               Q_FUNC_INFO, "wiersz poza zakresem");
    m_dane[wiersz] = dane;
    emit dataChanged(index(wiersz, 0), index(wiersz, columnCount() - 1));
}

if (!plik.open(QIODevice::ReadOnly)) {
    qCCritical(uiLog) << "Nie można otworzyć pliku:" << plik.fileName()
                      << plik.errorString();
}`),
              h(b("Zbieranie informacji od użytkownika", "Collecting information from the user")),
              p(b(
                "W aplikacji desktopowej warto zainstalować własny handler wiadomości, który zapisuje log do pliku z ograniczoną rotacją. Nie zapisuj danych osobowych, tokenów ani pełnych ścieżek, jeśli nie są potrzebne. Podczas zgłaszania błędu użytkownik powinien móc dołączyć plik logu jednym kliknięciem.",
                "In a desktop application it is worth installing a custom message handler that writes the log to a file with bounded rotation. Do not write personal data, tokens or full paths if they are not needed. When reporting an error, the user should be able to attach the log file with a single click."
              )),
              list(
                b("<strong>qInstallMessageHandler</strong> — przechwycenie komunikatów Qt i własnych.", "<strong>qInstallMessageHandler</strong> — intercepts Qt and custom messages."),
                b("<strong>Rotacja logów</strong> — ograniczenie rozmiaru i liczby plików.", "<strong>Log rotation</strong> — caps file size and file count."),
                b("<strong>Poziom w release</strong> — warning i critical domyślnie; debug tylko na żądanie.", "<strong>Release level</strong> — warning and critical by default; debug only on demand."),
                b("<strong>Kontekst</strong> — identyfikator operacji, wersja aplikacji, platforma.", "<strong>Context</strong> — operation ID, application version, platform."),
                b("<strong>Prywatność</strong> — redakcja sekretów i danych osobowych.", "<strong>Privacy</strong> — redact secrets and personal data.")
              ),
              note(b("qDebug w pętli", "qDebug in a loop"), b(
                "Logowanie w gorącej pętli potrafi zdominować wydajność, zwłaszcza gdy konsola jest otwarta. Używaj kategorii i poziomów, a w kodzie produkcyjnym nie zostawiaj logów na każdą iterację.",
                "Logging inside a hot loop can dominate performance, especially when the console is open. Use categories and levels, and do not leave per-iteration logs in production code."
              )),
              tip(b("Nadaj błędom identyfikator", "Give errors an identifier"), b(
                "Zamiast „wystąpił błąd” pokaż kod i krótki opis, a pełny log zapisz lokalnie. Użytkownik może podać kod w zgłoszeniu, a Ty masz punkt zaczepienia.",
                "Instead of “an error occurred”, show a code and a short description, and store the full log locally. The user can quote the code in a report and you have a starting point."
              )),
              warn(b(
                "Nie loguj haseł, tokenów, pełnych adresów URL z parametrami ani treści dokumentów. Logi często trafiają do zgłoszeń, chmury i kopii zapasowych. Traktuj je jak dane potencjalnie publiczne.",
                "Never log passwords, tokens, full URLs with parameters or document contents. Logs often end up in bug reports, the cloud and backups. Treat them as potentially public data."
              )),
              exercise(b("Diagnostyka pola", "Field diagnostics"), b(
                "Dodaj do aplikacji kategorie logowania dla sieci i UI oraz handler zapisujący log do pliku z rotacją. Uruchom ją z QT_LOGGING_RULES włączającym tylko sieć. Sprawdź, że plik nie rośnie bez końca i nie zawiera danych wrażliwych.",
                "Add logging categories for network and UI to your application, plus a handler that writes the log to a rotating file. Run it with QT_LOGGING_RULES enabling only the network category. Verify that the file does not grow without bound and contains no sensitive data."
              ),
                b("Kategorie są niezależne", "Categories are independent"),
                b("Log ma rotację", "The log rotates"),
                b("Dane wrażliwe są redagowane", "Sensitive data is redacted"))
            ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: wydajność", "Knowledge check: performance"),
      questions: [
        {
          q: b("Od czego powinna zacząć się optymalizacja?", "What should optimisation start with?"),
          options: [
            b("Od przepisania kodu na assembly", "Rewriting the code in assembly"),
            b("Od pomiaru i ustalenia baseline", "Measuring and establishing a baseline"),
            b("Od wyłączenia animacji", "Disabling animations"),
            b("Od zwiększenia liczby wątków", "Increasing the number of threads")
          ],
          answer: 1,
          explain: b("Bez pomiaru nie wiadomo, gdzie jest wąskie gardło. Baseline pozwala ocenić, czy zmiana naprawdę pomogła.", "Without measurement you do not know where the bottleneck is. A baseline lets you judge whether a change really helped.")
        },
        {
          q: b("Dlaczego processEvents w pętli nie jest dobrym rozwiązaniem?", "Why is calling processEvents in a loop a bad idea?"),
          options: [
            b("Jest zbyt szybkie", "It is too fast"),
            b("Powoduje ponowne wejście i nieprzewidywalny stan", "It causes re-entrancy and unpredictable state"),
            b("Nie istnieje w Qt", "It does not exist in Qt"),
            b("Blokuje wszystkie wątki", "It blocks all threads")
          ],
          answer: 1,
          explain: b("processEvents pozwala pętli obsłużyć zdarzenia w środku operacji, co może wywołać ten sam slot ponownie i zepsuć stan.", "processEvents lets the event loop handle events in the middle of an operation, which can invoke the same slot again and corrupt state.")
        },
        {
          q: b("Co oznacza copy-on-write w QString?", "What does copy-on-write mean in QString?"),
          options: [
            b("Każda kopia od razu kopiuje dane", "Every copy duplicates the data immediately"),
            b("Kopie współdzielą dane, dopóki jedna z nich nie zacznie pisać", "Copies share data until one of them writes to it"),
            b("Stringi są zawsze tylko do odczytu", "Strings are always read-only"),
            b("Qt używa garbage collectora", "Qt uses a garbage collector")
          ],
          answer: 1,
          explain: b("Implicit sharing współdzieli bufor, a rzeczywista kopia powstaje przy pierwszej modyfikacji.", "Implicit sharing shares the buffer, and the actual copy is made on the first modification.")
        },
        {
          q: b("Do czego służy qCDebug z kategorią?", "What is qCDebug with a category used for?"),
          options: [
            b("Do wyświetlania okien debugowania", "Displaying debug windows"),
            b("Do logowania, które można filtrować przez QT_LOGGING_RULES", "Logging that can be filtered with QT_LOGGING_RULES"),
            b("Do tworzenia punktów przerwania", "Creating breakpoints"),
            b("Do kompilacji w trybie release", "Compiling in release mode")
          ],
          answer: 1,
          explain: b("Kategorie logowania pozwalają włączać i wyłączać wybrane obszary bez zmian w kodzie, przez reguły środowiskowe.", "Logging categories let you enable and disable selected areas through environment rules without changing the code.")
        }
      ]
    }
  });
})();
