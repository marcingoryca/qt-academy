/* SIGNAL — kurs 02: Sygnały i sloty / Signals and slots */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "sygnaly",
    title: b("Sygnały i sloty", "Signals and slots"),
    subtitle: b("Mechanizm komunikacji, który zastępuje sztywne zależności między obiektami.", "The communication mechanism that replaces rigid dependencies between objects."),
    level: "Podstawy+",
    hours: 3,
    palette: ["#0ea5e9", "#0e9f6e"],
    motif: "signal",
    icon: "zap",
    description: b(
      "Sygnały i sloty od środka: meta-object, składnia connect, lambdy z kontekstem, typy połączeń, własne sygnały i właściwości. Kurs tłumaczy zarówno wygodę, jak i pułapki cyklu życia połączeń.",
      "Signals and slots from the inside: the meta-object, the connect syntax, lambdas with context, connection types, custom signals and properties. The course explains both the convenience and the lifetime pitfalls of connections."
    ),
    outcomes: [
      b("Rozumiesz, jak MOC i meta-object realizują sygnały i sloty.", "You understand how MOC and the meta-object implement signals and slots."),
      b("Dobierasz składnię connect i typ połączenia do sytuacji.", "You choose the right connect syntax and connection type for the situation."),
      b("Projektujesz własne sygnały, właściwości i bezpieczne połączenia.", "You design your own signals, properties and safe connections.")
    ],
    modules: [
      {
        title: b("Mechanizm", "Mechanism"),
        lessons: [
          l("v2-01", b("Sygnały i sloty od środka", "Signals and slots under the hood"), 55, 60,
            b("Meta-object, MOC i to, co naprawdę dzieje się po connect().", "The meta-object, MOC and what really happens after connect()."), [
              lead(b(
                "Sygnał to zdarzenie ogłoszone przez obiekt. Slot to funkcja, która może je odebrać. Połączenie nie jest magicznym callbackiem zapisanym w jednym obiekcie — to wpis w systemie meta-obiektów, który Qt potrafi odnaleźć i wywołać w czasie działania.",
                "A signal is an event announced by an object. A slot is a function that can receive it. A connection is not a magic callback stored in one object — it is an entry in the meta-object system that Qt can find and invoke at runtime."
              )),
              p(b(
                "Qt rozszerza C++ o introspekcję. Klasy z makrem <code>Q_OBJECT</code> otrzymują od MOC dodatkowy kod: statyczny meta-obiekt, tablicę metod, listę sygnałów i slotów, informacje o właściwościach oraz funkcję wywołującą metody po nazwie. Bez tego Qt nie mogłoby łączyć sygnałów w czasie działania ani obsługiwać QML.",
                "Qt extends C++ with introspection. Classes with the <code>Q_OBJECT</code> macro receive extra code from MOC: a static meta-object, a method table, a list of signals and slots, property information and a function that invokes methods by name. Without it, Qt could not connect signals at runtime or support QML."
              )),
              h(b("Sygnał to deklaracja, nie implementacja", "A signal is a declaration, not an implementation")),
              p(b(
                "W sekcji <code>signals</code> deklarujesz funkcję, ale nie piszesz jej ciała. MOC generuje implementację, która sprawdza, kto jest połączony, i wywołuje odpowiednie sloty. Makro <code>emit</code> nie robi nic poza dokumentacją intencji — po preprocessing'u jest puste. Sygnał wywołujesz jak zwykłą funkcję.",
                "In the <code>signals</code> section you declare a function but do not write its body. MOC generates the implementation that checks who is connected and invokes the right slots. The <code>emit</code> macro does nothing but document intent — after preprocessing it is empty. You call a signal like an ordinary function."
              )),
              code("C++", b("własny sygnał i slot", "custom signal and slot"), `class Licznik : public QObject {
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
              p(b(
                "Powyższe połączenie jest sprawdzane przez kompilator: typy argumentów sygnału i lambdy muszą być zgodne, a obiekt po stronie sygnału musi istnieć. To przewaga nowoczesnej składni nad starym <code>SIGNAL()/SLOT()</code>, które było sprawdzane dopiero w czasie działania.",
                "The connection above is checked by the compiler: the argument types of the signal and the lambda must match, and the object on the signal side must exist. This is the advantage of the modern syntax over the old <code>SIGNAL()/SLOT()</code>, which was only checked at runtime."
              )),
              h(b("Połączenie ma właściciela", "A connection has an owner")),
              p(b(
                "Każde połączenie jest powiązane z obiektem nadawcy i odbiorcy. Gdy jeden z nich zostanie zniszczony, Qt automatycznie usuwa połączenie. To dlatego nie musisz ręcznie rozłączać wszystkiego przy zamykaniu okna. Problem pojawia się wtedy, gdy lambda przechwytuje surowy wskaźnik do obiektu, który nie jest odbiorcą połączenia — Qt nie wie wtedy, że lambda zależy od tego obiektu.",
                "Every connection is tied to the sender and receiver objects. When either is destroyed, Qt automatically removes the connection. That is why you do not need to manually disconnect everything when closing a window. The problem arises when a lambda captures a raw pointer to an object that is not the receiver of the connection — Qt then does not know that the lambda depends on that object."
              )),
              note(b("Cztery argumenty connect", "Four arguments to connect"), b(
                "Pełna składnia connect(sender, sygnał, receiver, slot) wiąże połączenie z odbiorcą. W wersji z lambdą możesz podać kontekst jako trzeci argument: connect(sender, sygnał, context, lambda). Kontekst decyduje o cyklu życia połączenia i o wątku wykonania.",
                "The full connect(sender, signal, receiver, slot) syntax binds the connection to the receiver. In the lambda version you can pass a context as the third argument: connect(sender, signal, context, lambda). The context determines the connection's lifetime and the thread it executes in."
              )),
              tip(b("Myśl o połączeniu jak o kontrakcie", "Think of a connection as a contract"), b(
                "Nadawca obiecuje, że w pewnym momencie wywoła sygnał. Odbiorca deklaruje, co wtedy zrobi. Nie musi znać nadawcy, a nadawca nie musi znać odbiorcy. To właśnie ta niezależność czyni sygnały dobrym narzędziem architektury.",
                "The sender promises to emit a signal at some point. The receiver declares what it will do then. It does not need to know the sender, and the sender does not need to know the receiver. That independence is exactly what makes signals a good architectural tool."
              )),
              warn(b(
                "Dziedziczenie po QObject wymaga Q_OBJECT w klasie pochodnej, jeśli deklarujesz tam sygnały, sloty lub właściwości. Brak makra daje błędy linkowania lub połączenia, które nigdy nie działają — a kompilator nie zawsze ostrzeże.",
                "Inheriting from QObject requires Q_OBJECT in the derived class if you declare signals, slots or properties there. Omitting the macro gives link errors or connections that never work — and the compiler does not always warn you."
              )),
              exercise(b("Pierwszy własny sygnał", "Your first custom signal"), b(
                "Zbuduj klasę QObject z licznikiem i sygnałem informującym o zmianie. Połącz sygnał z etykietą przez lambdę z kontekstem. Następnie dodaj drugi slot i sprawdź, że oba odbierają to samo zdarzenie.",
                "Build a QObject class with a counter and a signal announcing a change. Connect the signal to a label through a lambda with context. Then add a second slot and verify that both receive the same event."
              ),
                b("Sygnał ma sensowną nazwę i typ argumentu", "The signal has a meaningful name and argument type"),
                b("Połączenie używa kontekstu", "The connection uses a context"),
                b("Zniszczenie etykiety nie powoduje błędu", "Destroying the label causes no error")
              )
            ]),
          l("v2-02", b("connect w praktyce", "connect in practice"), 50, 60,
            b("Składnie, lambdy, przeciążenia, QSignalBlocker i rozłączanie bez chaosu.", "Syntaxes, lambdas, overloads, QSignalBlocker and disconnecting without chaos."), [
              lead(b(
                "Sygnały i sloty są tak dobre, jak sposób ich łączenia. Qt daje kilka wariantów connect — od klasycznego po lambdy z kontekstem. Wybór wpływa na bezpieczeństwo, czytelność i koszt.",
                "Signals and slots are only as good as the way you connect them. Qt offers several connect variants — from the classic one to lambdas with context. The choice affects safety, readability and cost."
              )),
              p(b(
                "Najczęstsza składnia używa wskaźników do metod: <code>connect(nadawca, &Klasa::sygnal, odbiorca, &Klasa::slot)</code>. Kompilator sprawdza zgodność typów, a Qt zapisuje połączenie w meta-obiekcie. Jeśli metoda jest przeciążona, trzeba wskazać wersję przez <code>qOverload</code> lub rzutowanie.",
                "The most common syntax uses pointers to member functions: <code>connect(sender, &Class::signal, receiver, &Class::slot)</code>. The compiler checks type compatibility and Qt records the connection in the meta-object. If the method is overloaded, you must pick the right version via <code>qOverload</code> or a cast."
              )),
              h(b("Warianty, które warto znać", "Variants worth knowing")),
              list(
                b("<strong>Metoda – metoda</strong> — klasyczne, czytelne połączenie między obiektami.",
                  "<strong>Method – method</strong> — the classic, readable connection between objects."),
                b("<strong>Metoda – lambda bez kontekstu</strong> — krótkie akcje; połączenie żyje tak długo jak nadawca.",
                  "<strong>Method – lambda without context</strong> — short actions; the connection lives as long as the sender."),
                b("<strong>Metoda – kontekst – lambda</strong> — preferowane, gdy lambda dotyka innych obiektów.",
                  "<strong>Method – context – lambda</strong> — preferred when the lambda touches other objects."),
                b("<strong>Połączenie jednorazowe</strong> — z Qt::SingleShotConnection w Qt 6.5+ lub ręcznym disconnect.",
                  "<strong>One-shot connection</strong> — with Qt::SingleShotConnection in Qt 6.5+ or a manual disconnect."),
                b("<strong>Qt::UniqueConnection</strong> — chroni przed wielokrotnym dodaniem tego samego połączenia.",
                  "<strong>Qt::UniqueConnection</strong> — protects against adding the same connection multiple times.")
              ),
              code("C++", b("lambdy i kontekst", "lambdas and context"), `auto *przycisk = new QPushButton("Zapisz", okno);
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
              p(b(
                "Warto zauważyć, że lambda z kontekstem ma własny cykl życia niezależny od nadawcy. Jeśli kontekst zostanie zniszczony, połączenie jest usuwane, nawet gdy nadawca nadal istnieje. To najprostszy sposób uniknięcia wywołań na martwym wskaźniku.",
                "Note that a lambda with context has its own lifetime independent of the sender. If the context is destroyed, the connection is removed even while the sender still exists. This is the simplest way to avoid calls through a dead pointer."
              )),
              h(b("Cisza na czas zmiany", "Quiet while changing values")),
              p(b(
                "Gdy programowo zmieniasz wartość widgetu, jego sygnał może wywołać logikę, której w tym momencie nie chcesz. <code>QSignalBlocker</code> tymczasowo blokuje sygnały obiektu w bezpieczny, wyjątkowo odporny sposób — odblokowanie nastąpi w destruktorze.",
                "When you change a widget's value programmatically, its signal may trigger logic you do not want at that moment. <code>QSignalBlocker</code> temporarily blocks the object's signals in a safe, exception-resistant way — unblocking happens in its destructor."
              )),
              code("C++", b("QSignalBlocker", "QSignalBlocker"), `{
    const QSignalBlocker blocker(slider);
    slider->setValue(50); // valueChanged nie zostanie wyemitowane
}
// Po wyjściu z zakresu sygnały wracają do normy.`),
              note(b("QObject::disconnect", "QObject::disconnect"), b(
                "Możesz rozłączyć konkretne połączenie, wszystkie połączenia danego sygnału albo wszystkie połączenia obiektu. Zwracany obiekt QMetaObject::Connection pozwala rozłączyć dokładnie to jedno połączenie później. Przechowuj go, jeśli naprawdę potrzebujesz precyzji.",
                "You can disconnect a specific connection, all connections of a given signal or all connections of an object. The returned QMetaObject::Connection object lets you disconnect exactly that one connection later. Keep it if you really need that precision."
              )),
              tip(b("Nie łącz wszystkiego ze wszystkim", "Do not connect everything to everything"), b(
                "Jeśli jeden obiekt emituje pięć sygnałów, a drugi reaguje na wszystkie, może to oznaczać, że brakuje warstwy pośredniej. Sygnały mają opisywać znaczące zdarzenia, nie każdą zmianę pola.",
                "If one object emits five signals and another reacts to all of them, it may mean a layer in between is missing. Signals should describe meaningful events, not every field change."
              )),
              warn(b(
                "Lambda bez kontekstu, która przechwytuje this lub wskaźnik do innego obiektu, żyje tak długo jak nadawca. Jeśli nadawca jest długowieczny, a przechwycony obiekt krótkotrwały, dostaniesz dangling pointer. Zawsze podawaj kontekst, gdy lambda dotyka obiektów QObject.",
                "A lambda without context that captures this or a pointer to another object lives as long as the sender. If the sender is long-lived and the captured object is short-lived, you get a dangling pointer. Always provide a context when the lambda touches QObject instances."
              )),
              exercise(b("Trzy warianty połączenia", "Three connection variants"), b(
                "W jednym oknie połącz przycisk z etykietą trzema sposobami: metodą, lambdą z kontekstem i połączeniem jednorazowym. Następnie zablokuj sygnał slidera przy ustawianiu wartości i sprawdź, że etykieta nie reaguje.",
                "In one window, connect a button to a label in three ways: via a method, via a lambda with context and via a one-shot connection. Then block a slider's signal while setting its value and verify that the label does not react."
              ),
                b("Każde połączenie ma jasny właściciel", "Every connection has a clear owner"),
                b("Jednorazowe wywołanie nie powtarza się", "The one-shot call does not repeat"),
                b("QSignalBlocker nie zostawia trwale zablokowanego obiektu", "QSignalBlocker does not leave the object permanently blocked")
              )
            ])
        ]
      },
      {
        title: b("Bezpieczeństwo i własne API", "Safety and custom APIs"),
        lessons: [
          l("v2-03", b("Cykl życia połączeń i pułapki", "Connection lifetimes and pitfalls"), 55, 60,
            b("Kto żyje dłużej, jak działają typy połączeń i dlaczego sender() bywa zdradliwy.", "Who lives longer, how connection types work and why sender() can be treacherous."), [
              lead(b(
                "Sygnał może dotrzeć do odbiorcy w innym momencie, w innym wątku albo po tym, jak część obiektów zniknęła. Bezpieczne połączenia wynikają z jasnych zasad własności, a nie z nadziei, że kolejność zdarzeń będzie łaskawa.",
                "A signal can reach its receiver at a different moment, on a different thread, or after some objects have already disappeared. Safe connections follow from clear ownership rules, not from hoping that the event order will be kind."
              )),
              p(b(
                "Qt automatycznie usuwa połączenie, gdy zniszczony zostanie nadawca lub odbiorca. To jednak nie chroni przed sytuacjami, w których lambda przechwytuje obiekt niebędący odbiorcą. Nie chroni też przed logiką, która zakłada, że połączenie nastąpi dokładnie raz i natychmiast.",
                "Qt automatically removes a connection when either the sender or the receiver is destroyed. However, this does not protect you when a lambda captures an object that is not the receiver. Nor does it protect logic that assumes the connection fires exactly once and immediately."
              )),
              h(b("Typy połączeń", "Connection types")),
              list(
                b("<strong>Qt::AutoConnection</strong> — domyślne; bezpośrednie w tym samym wątku, kolejkowane między wątkami.",
                  "<strong>Qt::AutoConnection</strong> — the default; direct in the same thread, queued across threads."),
                b("<strong>Qt::DirectConnection</strong> — slot wykonuje się natychmiast w wątku nadawcy, także gdy odbiorca należy do innego wątku.",
                  "<strong>Qt::DirectConnection</strong> — the slot runs immediately in the sender's thread, even when the receiver belongs to another thread."),
                b("<strong>Qt::QueuedConnection</strong> — zdarzenie trafia do kolejki wątku odbiorcy i wykona się później.",
                  "<strong>Qt::QueuedConnection</strong> — the event goes into the receiver thread's queue and runs later."),
                b("<strong>Qt::BlockingQueuedConnection</strong> — nadawca czeka na zakończenie slotu; nigdy nie używaj tego w tym samym wątku.",
                  "<strong>Qt::BlockingQueuedConnection</strong> — the sender waits for the slot to finish; never use it in the same thread."),
                b("<strong>Qt::UniqueConnection</strong> — flaga łączona z innym typem, zapobiega duplikatom.",
                  "<strong>Qt::UniqueConnection</strong> — a flag combined with another type, preventing duplicates.")
              ),
              p(b(
                "Zrozumienie różnicy między bezpośrednim a kolejkowanym połączeniem jest kluczowe dla wątków. Bezpośrednie wywołanie nie przełącza wątku: slot wykonuje się tam, gdzie wyemitowano sygnał. Kolejkowane odkłada wykonanie do pętli zdarzeń odbiorcy, co jest bezpieczne dla GUI, ale zmienia czas i kolejność.",
                "Understanding the difference between direct and queued connections is crucial for threading. A direct call does not switch threads: the slot runs where the signal was emitted. A queued connection defers execution to the receiver's event loop, which is safe for the GUI but changes timing and ordering."
              )),
              code("C++", b("połączenie między wątkami", "cross-thread connection"), `connect(worker, &Worker::wynikGotowy,
        this, &Okno::pokazWynik,
        Qt::QueuedConnection);

// Slot Okno::pokazWynik wykona się w wątku GUI,
// mimo że sygnał wyemitowano w wątku roboczym.`),
              h(b("sender() i reentrancy", "sender() and reentrancy")),
              p(b(
                "W slocie możesz sprawdzić <code>sender()</code>, ale to prowadzi do kodu, który zachowuje się różnie w zależności od tego, kto wywołał zdarzenie. Znacznie czytelniej jest przekazać potrzebne dane w argumencie sygnału albo użyć osobnych slotów. Wyjątkiem bywają generyczne edytory i dynamiczne interfejsy.",
                "In a slot you can inspect <code>sender()</code>, but this leads to code that behaves differently depending on who triggered the event. It is much cleaner to pass the needed data in a signal argument or use separate slots. Generic editors and dynamic interfaces are the exception."
              )),
              p(b(
                "Uważaj też na ponowne wejście. Slot może zostać wywołany ponownie, zanim poprzednie wywołanie się zakończy — na przykład gdy w trakcie obsługi kliknięcia wywołasz processEvents albo otworzysz modalny dialog. Zabezpieczaj stan flagą lub projektuj operacje jako idempotentne.",
                "Watch out for reentrancy too. A slot can be invoked again before the previous call finishes — for example when you call processEvents inside a click handler or open a modal dialog. Guard the state with a flag or design operations to be idempotent."
              )),
              note(b("Blokowanie wątku", "Thread blocking"), b(
                "BlockingQueuedConnection zakleszczy aplikację, jeśli nadawca i odbiorca są w tym samym wątku. To najczęstszy błąd przy próbie „synchronicznego” wywołania z wątku roboczego do GUI.",
                "BlockingQueuedConnection will deadlock the application if the sender and receiver are in the same thread. This is the most common mistake when trying to make a “synchronous” call from a worker thread to the GUI."
              )),
              tip(b("Preferuj sygnały jednokierunkowe", "Prefer one-way signals"), b(
                "Dobry sygnał opisuje zdarzenie, a nie żądanie zwrotne. Jeśli potrzebujesz odpowiedzi, rozważ osobny sygnał wyniku i stan oczekiwania w obiekcie, zamiast ukrytego sprzężenia zwrotnego.",
                "A good signal describes an event, not a request for a response. If you need an answer, consider a separate result signal and a pending state in the object instead of hidden feedback coupling."
              )),
              warn(b(
                "Nie przechowuj surowego wskaźnika do QObject w lambdzie, jeśli nie masz gwarancji, że obiekt żyje. Użyj QPointer, kontekstu połączenia albo sygnału z argumentem wartościowym.",
                "Do not store a raw pointer to a QObject in a lambda unless you are sure the object is alive. Use QPointer, a connection context or a signal with a value argument."
              )),
              exercise(b("Symulacja kolejki zdarzeń", "Event queue simulation"), b(
                "Utwórz obiekt roboczy, który emituje wynik kilka razy, i połącz go z etykietą w GUI. Porównaj zachowanie DirectConnection i QueuedConnection, logując identyfikator wątku. Opisz, co się zmienia i dlaczego.",
                "Create a worker object that emits a result several times and connect it to a label in the GUI. Compare the behaviour of DirectConnection and QueuedConnection while logging the thread ID. Describe what changes and why."
              ),
                b("Wiesz, w którym wątku wykonuje się slot", "You know which thread the slot runs in"),
                b("Rozumiesz różnicę czasu wykonania", "You understand the difference in execution timing"),
                b("Nie blokujesz GUI", "You do not block the GUI")
              )
            ]),
          l("v2-04", b("Własne sygnały, właściwości i typy", "Custom signals, properties and types"), 55, 60,
            b("Q_PROPERTY, QMetaType i dane, które mogą przejść przez kolejkę zdarzeń.", "Q_PROPERTY, QMetaType and data that can cross the event queue."), [
              lead(b(
                "Sygnały są użyteczne także poza GUI: opisują zmiany stanu w modelach, usługach i warstwie danych. Aby działały przewidywalnie, muszą mieć dobrze zaprojektowane argumenty i zarejestrowane typy.",
                "Signals are useful outside the GUI too: they describe state changes in models, services and the data layer. To work predictably, they need well-designed arguments and registered types."
              )),
              p(b(
                "Sygnał powinien nieść to, co odbiorca naprawdę potrzebuje, i nic więcej. Przekazywanie całego obiektu przez referencję bywa wygodne w tym samym wątku, ale w połączeniu kolejkowanym Qt musi skopiować argument. Jeśli typ nie jest znany systemowi meta-typów, połączenie zgłosi błąd w czasie działania.",
                "A signal should carry what the receiver really needs and nothing more. Passing a whole object by reference can be convenient in the same thread, but in a queued connection Qt has to copy the argument. If the type is unknown to the meta-type system, the connection reports an error at runtime."
              )),
              h(b("Właściwości jako API obiektu", "Properties as an object's API")),
              p(b(
                "Makro <code>Q_PROPERTY</code> opisuje właściwość czytelną i zapisywalną, którą można odczytać przez meta-system, powiązać z QML albo animować. Wymaga gettera, opcjonalnego settera i sygnału notify. To sygnał notify informuje bindings QML o zmianie — bez niego interfejs nie odświeży się automatycznie.",
                "The <code>Q_PROPERTY</code> macro describes a readable and writable property that can be read through the meta-system, bound in QML or animated. It requires a getter, an optional setter and a notify signal. It is the notify signal that informs QML bindings of a change — without it the interface will not refresh automatically."
              )),
              code("C++", b("właściwość z sygnałem notify", "property with a notify signal"), `class Ustawienia : public QObject {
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
              h(b("Typy w połączeniach kolejkowanych", "Types in queued connections")),
              p(b(
                "Gdy sygnał przechodzi między wątkami, Qt kopiuje argumenty do zdarzenia. Typ musi być znany przez <code>QMetaType</code> i mieć publiczny konstruktor kopiujący oraz destruktor. Typy wbudowane i większość typów Qt jest zarejestrowana automatycznie; własne struktury trzeba zarejestrować.",
                "When a signal crosses threads, Qt copies the arguments into the event. The type must be known to <code>QMetaType</code> and have a public copy constructor and destructor. Built-in types and most Qt types are registered automatically; custom structs must be registered."
              )),
              code("C++", b("rejestracja własnego typu", "registering a custom type"), `struct Wynik {
    int kod = 0;
    QString opis;
};

Q_DECLARE_METATYPE(Wynik)

// Rejestracja przed pierwszym połączeniem kolejkowanym
qRegisterMetaType<Wynik>("Wynik");

emit zakonczono(Wynik{ 0, "OK" });`),
              note(b("Q_DECLARE_METATYPE a qRegisterMetaType", "Q_DECLARE_METATYPE vs qRegisterMetaType"), b(
                "Q_DECLARE_METATYPE informuje kompilator i meta-system o typie. qRegisterMetaType rejestruje nazwę w czasie działania, co jest potrzebne przy połączeniach kolejkowanych i API opartych na nazwach. W Qt 6 wiele typów rejestruje się automatycznie, ale własne struktury nadal wymagają jawnej decyzji.",
                "Q_DECLARE_METATYPE informs the compiler and the meta-system about the type. qRegisterMetaType registers the name at runtime, which is needed for queued connections and name-based APIs. In Qt 6 many types register automatically, but custom structs still require an explicit decision."
              )),
              tip(b("Sygnały nazywaj od zdarzenia", "Name signals after events"), b(
                "Dobrze: valueChanged, saveFinished, connectionLost. Źle: update, doIt, onButton. Nazwa sygnału powinna dać odbiorcy odpowiedź na pytanie „co się stało?”, bez zaglądania do implementacji.",
                "Good: valueChanged, saveFinished, connectionLost. Bad: update, doIt, onButton. A signal name should answer the receiver's question “what happened?” without looking into the implementation."
              )),
              warn(b(
                "Nie emituj sygnału notify z settera, jeśli wartość się nie zmieniła. Powoduje to zbędne odświeżenia, pętle bindingów i trudne do znalezienia cykle. Zawsze porównuj nową wartość ze stanem.",
                "Do not emit the notify signal from a setter if the value has not changed. It causes unnecessary refreshes, binding loops and hard-to-find cycles. Always compare the new value against the current state."
              )),
              exercise(b("Model ustawień", "Settings model"), b(
                "Zaprojektuj klasę z co najmniej trzema właściwościami Q_PROPERTY i sygnałami notify. Podłącz ją do prostego formularza, a następnie sprawdź, że zmiana wartości programowo i przez interfejs wywołuje ten sam sygnał dokładnie raz.",
                "Design a class with at least three Q_PROPERTY properties and notify signals. Connect it to a simple form, then verify that changing a value programmatically and through the UI emits the same signal exactly once."
              ),
                b("Każda właściwość ma getter, setter i notify", "Every property has a getter, setter and notify"),
                b("Setter nie emituje sygnału bez zmiany", "The setter does not emit a signal without a change"),
                b("Typy przechodzą przez połączenie kolejkowane", "The types pass through a queued connection")
              )
            ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: sygnały i sloty", "Knowledge check: signals and slots"),
      questions: [
        {
          q: b("Co generuje MOC dla klasy z Q_OBJECT?", "What does MOC generate for a class with Q_OBJECT?"),
          options: [
            b("Plik wykonywalny", "An executable file"),
            b("Meta-obiekt, informacje o sygnałach, slotach i właściwościach", "A meta-object, information about signals, slots and properties"),
            b("Dokumentację HTML", "HTML documentation"),
            b("Plik tłumaczenia", "A translation file")
          ],
          answer: 1,
          explain: b("MOC tworzy kod meta-obiektu, który umożliwia introspekcję, połączenia i integrację z QML.", "MOC creates the meta-object code that enables introspection, connections and QML integration.")
        },
        {
          q: b("Który typ połączenia sprawia, że slot wykonuje się w wątku odbiorcy?", "Which connection type makes the slot run in the receiver's thread?"),
          options: [
            b("Qt::DirectConnection", "Qt::DirectConnection"),
            b("Qt::QueuedConnection", "Qt::QueuedConnection"),
            b("Qt::UniqueConnection", "Qt::UniqueConnection"),
            b("Qt::AutoConnection zawsze w wątku nadawcy", "Qt::AutoConnection always in the sender's thread")
          ],
          answer: 1,
          explain: b("QueuedConnection odkłada wywołanie do pętli zdarzeń wątku odbiorcy.", "QueuedConnection defers the call to the receiver thread's event loop.")
        },
        {
          q: b("Po co podawać kontekst w connect(sender, signal, context, lambda)?", "Why provide a context in connect(sender, signal, context, lambda)?"),
          options: [
            b("Aby przyspieszyć połączenie", "To speed up the connection"),
            b("Aby połączenie żyło nie dłużej niż kontekst", "So the connection lives no longer than the context"),
            b("Aby wymusić DirectConnection", "To force DirectConnection"),
            b("Aby zarejestrować typ w QMetaType", "To register the type in QMetaType")
          ],
          answer: 1,
          explain: b("Kontekst jest odbiorcą połączenia. Gdy kontekst zniknie, połączenie zostanie automatycznie usunięte.", "The context is the receiver of the connection. When the context disappears, the connection is removed automatically.")
        },
        {
          q: b("Czego wymaga własny typ przekazywany przez połączenie kolejkowane?", "What does a custom type passed through a queued connection require?"),
          options: [
            b("Dziedziczenia po QWidget", "Inheriting from QWidget"),
            b("Rejestracji w systemie meta-typów i kopiowalności", "Registration in the meta-type system and copyability"),
            b("Dziedziczenia po QThread", "Inheriting from QThread"),
            b("Bycia wskaźnikiem", "Being a pointer")
          ],
          answer: 1,
          explain: b("Argumenty połączenia kolejkowanego są kopiowane, więc typ musi być znany QMetaType i mieć poprawną semantykę kopiowania.", "Queued connection arguments are copied, so the type must be known to QMetaType and have correct copy semantics.")
        }
      ]
    }
  });
})();
