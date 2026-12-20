/* SIGNAL — kurs 06: Wątki i współbieżność / Threads and concurrency */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "watki",
    title: b("Wątki i współbieżność", "Threads and concurrency"),
    subtitle: b("QThread, affinity i praca w tle bez zamrażania interfejsu.", "QThread, affinity and background work without freezing the UI."),
    level: "Zaawansowany",
    hours: 4,
    palette: ["#ea580c", "#eab308"],
    motif: "threads",
    icon: "refresh",
    description: b("Model wątków Qt: pętla zdarzeń w każdym wątku, affinity obiektów, moveToThread, połączenia kolejkowane, mutexy i QtConcurrent. Kurs kładzie nacisk na bezpieczne zamykanie i unikanie wyścigów.", "Qt's threading model: an event loop in every thread, object affinity, moveToThread, queued connections, mutexes and QtConcurrent. The course emphasises safe shutdown and avoiding race conditions."),
    outcomes: [
      b("Rozumiesz affinity obiektów i rolę pętli zdarzeń w wątku.", "You understand object affinity and the role of the event loop in a thread."),
      b("Bezpiecznie komunikujesz wątek roboczy z GUI.", "You communicate safely between a worker thread and the GUI."),
      b("Używasz QtConcurrent, puli wątków i poprawnie kończysz pracę.", "You use QtConcurrent and the thread pool, and you shut work down correctly.")
    ],
    modules: [
      {
        title: b("Model współbieżności", "The concurrency model"),
        lessons: [
          l("v6-01", b("QThread i affinity obiektów", "QThread and object affinity"), 60, 60, b("Dlaczego QThread to nie wątek roboczy i jak działa moveToThread.", "Why QThread is not a worker thread and how moveToThread works."), [
            lead(b("W Qt wątek to nie obiekt QThread. QThread jest uchwytem do wątku systemowego i zarządza jego pętlą zdarzeń. Kod, który ma działać w tle, umieszcza się w obiekcie przeniesionym do tego wątku.", "In Qt, a thread is not a QThread object. QThread is a handle to an operating-system thread and manages its event loop. Code that is meant to run in the background goes into an object moved to that thread.")),
            p(b("Każdy wątek Qt może mieć własną pętlę zdarzeń, uruchamianą przez <code>QThread::exec()</code>. Obiekty QObject mają affinity — przypisanie do konkretnego wątku. Sygnały i timery obiektu są obsługiwane w wątku, do którego obiekt należy. Jeśli obiekt żyje w wątku GUI, jego sloty wykonują się w GUI, nawet gdy sygnał nadano z innego wątku.", "Every Qt thread can have its own event loop, started by <code>QThread::exec()</code>. QObject instances have affinity — an association with a specific thread. An object's signals and timers are handled in the thread the object belongs to. If an object lives in the GUI thread, its slots execute in the GUI thread even when the signal was emitted from another thread.")),
            h(b("Wzorzec worker + moveToThread", "The worker + moveToThread pattern")),
            code("C++", b("obiekt roboczy w osobnym wątku", "worker object in a separate thread"), `class Worker : public QObject {
    Q_OBJECT
public slots:
    void pracuj()
    {
        for (int i = 0; i < 100; ++i) {
            if (QThread::currentThread()->isInterruptionRequested()) {
                emit przerwano();
                return;
            }
            // ciężka praca
            emit postep(i);
        }
        emit zakonczono();
    }

signals:
    void postep(int procent);
    void zakonczono();
    void przerwano();
};

auto *thread = new QThread(this);
auto *worker = new Worker;          // bez rodzica: przeniesiemy go
worker->moveToThread(thread);

connect(thread, &QThread::started, worker, &Worker::pracuj);
connect(worker, &Worker::zakonczono, thread, &QThread::quit);
connect(worker, &Worker::zakonczono, worker, &QObject::deleteLater);
connect(thread, &QThread::finished, thread, &QObject::deleteLater);

thread->start();`),
            p(b("Obiekt <code>worker</code> nie ma rodzica, ponieważ obiekt z rodzicem nie może zostać przeniesiony do innego wątku. Po zakończeniu pracy worker usuwa się przez <code>deleteLater</code> w swoim wątku, a wątek kończy pętlę przez <code>quit</code>. To najbezpieczniejszy schemat dla długotrwałych zadań.", "The <code>worker</code> object has no parent because an object with a parent cannot be moved to another thread. When the work is done, the worker deletes itself through <code>deleteLater</code> in its own thread, and the thread ends its event loop through <code>quit</code>. This is the safest pattern for long-running tasks.")),
            list(
              b("<strong>moveToThread</strong> — przenosi affinity obiektu; nie przenosi jego dzieci.", "<strong>moveToThread</strong> — moves the object's affinity; it does not move its children."),
              b("<strong>start()</strong> — uruchamia wątek i jego pętlę zdarzeń.", "<strong>start()</strong> — starts the thread and its event loop."),
              b("<strong>quit()</strong> — prosi pętlę o zakończenie po bieżących zdarzeniach.", "<strong>quit()</strong> — asks the event loop to finish after current events."),
              b("<strong>wait()</strong> — czeka na zakończenie wątku; nie wywołuj z wątku GUI bez potrzeby.", "<strong>wait()</strong> — waits for the thread to finish; do not call it from the GUI thread unless necessary."),
              b("<strong>requestInterruption()</strong> — kooperacyjna prośba o przerwanie pracy.", "<strong>requestInterruption()</strong> — a cooperative request to stop the work.")
            ),
            note(b("Dziedziczenie po QThread", "Subclassing QThread"), b("Można nadpisać run(), ale wtedy zwykle rezygnujesz z pętli zdarzeń i sygnałów w tym wątku. Dla zadań sterowanych zdarzeniami preferuj moveToThread. Dziedziczenie ma sens dla bardzo prostych, jednorazowych pętli.", "You can override run(), but then you usually give up the event loop and signals in that thread. For event-driven tasks, prefer moveToThread. Inheritance makes sense for very simple, one-off loops.")),
            tip(b("Nazywaj wątki", "Name your threads"), b("Ustaw <code>QThread::setObjectName()</code> i nazwę wątku systemowego. W logach i debuggerze od razu zobaczysz, który wątek wykonał daną operację. To oszczędza godziny przy analizie wyścigów.", "Set <code>QThread::setObjectName()</code> and the OS thread name. In logs and the debugger you will immediately see which thread performed a given operation. That saves hours when analysing races.")),
            warn(b("Nie twórz widgetów ani nie dotykaj GUI z wątku roboczego. QWidget nie jest thread-safe. Jedynym bezpiecznym sposobem jest wysłanie sygnału lub zadania do wątku GUI.", "Do not create widgets or touch the GUI from a worker thread. QWidget is not thread-safe. The only safe way is to send a signal or a task to the GUI thread.")),
            exercise(b("Worker z postępem", "A worker with progress"), b("Zbuduj aplikację z przyciskiem Start, paskiem postępu i przyciskiem Anuluj. Praca odbywa się w workerze przeniesionym do QThread, a postęp trafia do GUI przez połączenie kolejkowane. Sprawdź, że zamknięcie okna kończy wątek.", "Build an application with a Start button, a progress bar and a Cancel button. The work happens in a worker moved to a QThread, and progress reaches the GUI through a queued connection. Verify that closing the window stops the thread."), b("GUI pozostaje responsywne", "The GUI stays responsive"), b("Anulowanie jest kooperacyjne", "Cancellation is cooperative"), b("Wątek kończy się bez ostrzeżeń", "The thread terminates without warnings"))
          ]),
          l("v6-02", b("Komunikacja i synchronizacja", "Communication and synchronisation"), 60, 60, b("Połączenia kolejkowane, mutexy, blokady odczytu i pułapki współdzielonego stanu.", "Queued connections, mutexes, read locks and the pitfalls of shared state."), [
            lead(b("Współbieżność jest bezpieczna wtedy, gdy dane mają jasnego właściciela, a komunikacja odbywa się przez wąskie, dobrze zdefiniowane kanały. W Qt najwygodniejszym kanałem są sygnały z połączeniem kolejkowanym.", "Concurrency is safe when data has a clear owner and communication goes through narrow, well-defined channels. In Qt, the most convenient channel is signals with a queued connection.")),
            p(b("Połączenie kolejkowane kopiuje argumenty i umieszcza zdarzenie w kolejce wątku odbiorcy. Nadawca nie czeka. To naturalny sposób przekazywania wyników z pracy w tle do GUI. Trzeba jednak pamiętać, że argumenty muszą być kopiowalne i znane systemowi meta-typów.", "A queued connection copies the arguments and posts an event to the receiver thread's queue. The sender does not wait. This is the natural way to pass results from background work to the GUI. Remember, however, that the arguments must be copyable and known to the meta-type system.")),
            code("C++", b("wynik z wątku do GUI", "result from a thread to the GUI"), `struct Wynik {
    QString sciezka;
    qint64 rozmiar = 0;
};
Q_DECLARE_METATYPE(Wynik)

connect(worker, &Worker::wynikGotowy,
        this, &Okno::dodajWynik,
        Qt::QueuedConnection);

// Slot w Okno wykonuje się w wątku GUI.
// Worker nie dotyka modelu ani widgetów.`),
            h(b("Blokady", "Locks")),
            list(
              b("<strong>QMutex</strong> — wzajemne wykluczenie; najprostsza ochrona współdzielonego stanu.", "<strong>QMutex</strong> — mutual exclusion; the simplest protection for shared state."),
              b("<strong>QMutexLocker</strong> — RAII; odblokowuje nawet przy wyjątku lub wczesnym return.", "<strong>QMutexLocker</strong> — RAII; it unlocks even on an exception or an early return."),
              b("<strong>QReadWriteLock</strong> — wielu czytelników albo jeden pisarz; dobre dla rzadkich zapisów.", "<strong>QReadWriteLock</strong> — many readers or one writer; good for infrequent writes."),
              b("<strong>QSemaphore</strong> — ograniczanie liczby jednoczesnych operacji.", "<strong>QSemaphore</strong> — limiting the number of simultaneous operations."),
              b("<strong>QAtomicInt / std::atomic</strong> — pojedyncze operacje bez blokady; nie zastępują logiki transakcji.", "<strong>QAtomicInt / std::atomic</strong> — single lock-free operations; they do not replace transaction logic.")
            ),
            code("C++", b("mutex i RAII", "mutex and RAII"), `class Bufor {
public:
    void dodaj(const QString &wpis)
    {
        QMutexLocker lock(&m_mutex);
        m_wpisy.append(wpis);
    }

    QStringList ostatnie(int n) const
    {
        QMutexLocker lock(&m_mutex);
        return m_wpisy.mid(qMax(0, m_wpisy.size() - n));
    }

private:
    mutable QMutex m_mutex;
    QStringList m_wpisy;
};`),
            p(b("Mutex chroni tylko wtedy, gdy każdy dostęp do danych przechodzi przez tę samą blokadę. Jeśli jedna metoda czyta bez blokady, wyścig nadal istnieje. Zasada jest prosta: współdzielony stan albo jest niezmienny, albo zawsze chroniony, albo do niego nie sięgasz z wielu wątków.", "A mutex protects data only when every access goes through the same lock. If one method reads without the lock, the race still exists. The rule is simple: shared state is either immutable, always protected, or you do not touch it from multiple threads.")),
            note(b("GUI nie jest thread-safe", "The GUI is not thread-safe"), b("Wątki robocze nie mogą wywoływać metod QWidget ani modeli powiązanych z widokiem. Wyjątkiem są operacje jawnie zaprojektowane jako thread-safe, ale takich w GUI jest bardzo mało. Używaj sygnałów.", "Worker threads must not call methods of QWidget or models connected to a view. The exception is operations explicitly designed to be thread-safe, but there are very few of those in the GUI. Use signals.")),
            tip(b("Preferuj przekazywanie wartości", "Prefer passing values"), b("Zamiast współdzielić duży obiekt między wątkami, przekazuj kopię lub niezmienny wynik. Im mniej współdzielonego stanu, tym mniej blokad i wyścigów.", "Instead of sharing a large object between threads, pass a copy or an immutable result. The less shared state, the fewer locks and races.")),
            warn(b("Zakleszczenie najczęściej powstaje, gdy dwie blokady są zdobywane w różnej kolejności. Ustal globalny porządek blokad albo połącz dane w jedną strukturę chronioną jednym mutexem.", "A deadlock most often arises when two locks are acquired in a different order. Establish a global lock order or combine the data into one structure protected by a single mutex.")),
            exercise(b("Współdzielony licznik", "A shared counter"), b("Napisz program, w którym kilka wątków zwiększa licznik. Najpierw bez synchronizacji, potem z QMutex, a na końcu z atomikiem. Uruchom wielokrotnie i porównaj wyniki. Opisz, dlaczego bez synchronizacji wynik bywa błędny.", "Write a program in which several threads increment a counter. First without synchronisation, then with QMutex, and finally with an atomic. Run it many times and compare the results. Explain why the result is sometimes wrong without synchronisation."), b("Blokada obejmuje całą operację logiczną", "The lock covers the entire logical operation"), b("Atomik nie jest używany do złożonych inwariantów", "The atomic is not used for complex invariants"), b("Brak wyścigu potwierdzony testem", "The absence of races is confirmed by a test"))
          ])
        ]
      },
      {
        title: b("Zadania i zamykanie", "Tasks and shutdown"),
        lessons: [
          l("v6-03", b("QtConcurrent i pula wątków", "QtConcurrent and the thread pool"), 55, 60, b("Mapowanie, filtrowanie i QFutureWatcher bez ręcznego zarządzania wątkami.", "Mapping, filtering and QFutureWatcher without manual thread management."), [
            lead(b("Nie każde zadanie wymaga własnego QThread. QtConcurrent uruchamia funkcje w globalnej puli wątków i zwraca QFuture, który pozwala śledzić postęp oraz odebrać wynik.", "Not every task requires its own QThread. QtConcurrent runs functions in the global thread pool and returns a QFuture that lets you track progress and collect the result.")),
            p(b("Pula wątków jest dobrym rozwiązaniem dla wielu krótkich zadań: przetwarzania obrazów, parsowania plików, obliczeń na kolekcjach. Nie nadaje się do zadań, które muszą mieć własną pętlę zdarzeń i stałą tożsamość wątku — tam lepszy jest jawny QThread z workerem.", "A thread pool is a good fit for many short tasks: image processing, file parsing, calculations over collections. It is not suitable for tasks that need their own event loop and a stable thread identity — there an explicit QThread with a worker is better.")),
            code("C++", b("QtConcurrent z watcher", "QtConcurrent with a watcher"), `auto *watcher = new QFutureWatcher<QImage>(this);

connect(watcher, &QFutureWatcher<QImage>::finished, this, [watcher] {
    const QImage wynik = watcher->result();
    pokazObraz(wynik);
    watcher->deleteLater();
});

const QImage wejscie = wczytajObraz();
watcher->setFuture(QtConcurrent::run([wejscie] {
    return przetworz(wejscie); // ciężka operacja poza GUI
}));`),
            h(b("Mapowanie i filtrowanie", "Mapping and filtering")),
            p(b("<code>QtConcurrent::mapped</code> przekształca każdy element kolekcji, a <code>filtered</code> wybiera elementy spełniające predykat. Wyniki są dostępne przez iterator QFuture. W Qt 6 wygodnie używać <code>QFuture::then</code> do łańcuchowego przetwarzania, ale nadal trzeba pamiętać o wątku, w którym wykonuje się kontynuacja.", "<code>QtConcurrent::mapped</code> transforms every element of a collection, and <code>filtered</code> selects elements that satisfy a predicate. Results are available through a QFuture iterator. In Qt 6 it is convenient to use <code>QFuture::then</code> for chained processing, but you still need to remember which thread the continuation runs in.")),
            list(
              b("<strong>run</strong> — jedno zadanie w puli.", "<strong>run</strong> — a single task in the pool."),
              b("<strong>mapped</strong> — transformacja całej kolekcji.", "<strong>mapped</strong> — transformation of a whole collection."),
              b("<strong>filtered</strong> — selekcja elementów.", "<strong>filtered</strong> — selection of elements."),
              b("<strong>mappedReduced</strong> — transformacja i agregacja w jednym przebiegu.", "<strong>mappedReduced</strong> — transformation and aggregation in one pass."),
              b("<strong>QFutureWatcher</strong> — sygnały postępu i zakończenia w świecie QObject.", "<strong>QFutureWatcher</strong> — progress and completion signals in the QObject world.")
            ),
            note(b("Rozmiar puli", "Thread pool size"), b("Globalna pula ma limit wynikający z liczby rdzeni. Możesz go zmienić przez QThreadPool::globalInstance()->setMaxThreadCount(), ale rzadko jest to potrzebne. Zbyt duża liczba wątków zwiększa narzut i zużycie pamięci.", "The global pool has a limit based on the number of cores. You can change it through QThreadPool::globalInstance()->setMaxThreadCount(), but that is rarely needed. Too many threads increase overhead and memory usage.")),
            tip(b("Zadania powinny być krótkie", "Tasks should be short"), b("Długie zadanie w puli blokuje jeden z wątków dla innych zadań. Jeśli operacja trwa minuty, rozważ osobny QThread albo podział na etapy z możliwością anulowania.", "A long task in the pool occupies one of the threads that other tasks could use. If an operation takes minutes, consider a separate QThread or splitting it into stages that can be cancelled.")),
            warn(b("QFuture nie jest magicznym anulowaniem. cancel() działa kooperacyjnie i nie zabije wątku w środku operacji. Twoja funkcja musi sprawdzać stan anulowania i kończyć się w kontrolowanym punkcie.", "QFuture is not magic cancellation. cancel() works cooperatively and will not kill the thread in the middle of an operation. Your function must check the cancellation state and finish at a controlled point.")),
            exercise(b("Przetwarzanie wsadowe", "Batch processing"), b("Użyj QtConcurrent::mapped do przetworzenia listy plików tekstowych (np. policzenia linii). Połącz QFutureWatcher z paskiem postępu i etykietą wyniku. Sprawdź, że GUI nie zamarza przy dużym zestawie.", "Use QtConcurrent::mapped to process a list of text files (for example, count their lines). Connect QFutureWatcher to a progress bar and a result label. Verify that the GUI does not freeze with a large set."), b("GUI pozostaje responsywne", "The GUI stays responsive"), b("Postęp jest aktualizowany", "Progress is updated"), b("Błąd jednego pliku nie psuje całego wyniku", "A failure of one file does not spoil the whole result"))
          ]),
          l("v6-04", b("Bezpieczne zamykanie i debugowanie", "Safe shutdown and debugging"), 60, 60, b("Anulowanie, kolejność niszczenia i narzędzia, które pokazują wyścigi.", "Cancellation, destruction order and tools that reveal races."), [
            lead(b("Aplikacja wielowątkowa jest poprawna dopiero wtedy, gdy potrafi się zamknąć. Wiele błędów pojawia się nie przy starcie, lecz przy zamykaniu okna, gdy wątki nadal pracują, a obiekty już znikają.", "A multithreaded application is correct only when it can shut down. Many bugs appear not at startup but when the window closes, while threads are still running and objects are already disappearing.")),
            p(b("Zamknięcie powinno być sekwencją jawnych kroków: zatrzymanie przyjmowania nowej pracy, poinformowanie workerów o przerwaniu, oczekiwanie na zakończenie, rozłączenie sygnałów i dopiero potem zniszczenie obiektów. Każdy z tych kroków może się nie udać, więc potrzebny jest limit czasu i logowanie.", "Shutdown should be a sequence of explicit steps: stop accepting new work, tell workers to interrupt, wait for them to finish, disconnect signals and only then destroy objects. Any of these steps can fail, so a timeout and logging are needed.")),
            h(b("Kooperacyjne anulowanie", "Cooperative cancellation")),
            code("C++", b("przerwanie i bezpieczne zamknięcie", "interruption and safe shutdown"), `void Okno::zamknij()
{
    if (m_thread && m_thread->isRunning()) {
        m_thread->requestInterruption();

        // Worker sprawdza flagę w pętli i kończy pracę.
        if (!m_thread->wait(5000)) {
            qWarning() << "Wątek nie zakończył się w czasie";
        }
    }
    close();
}

void Worker::pracuj()
{
    while (!QThread::currentThread()->isInterruptionRequested()) {
        // porcja pracy
        QThread::msleep(20);
    }
    emit zakonczono();
}`),
            p(b("Flaga przerwania jest tylko prośbą. Jeśli worker wykonuje długie, niepodzielne obliczenie, nie zareaguje, dopóki go nie skończy. Projektuj pracę w małych porcjach i sprawdzaj przerwanie między nimi. Dla operacji blokujących użyj limitów czasu.", "The interruption flag is only a request. If a worker performs a long, indivisible computation, it will not react until it finishes. Design the work in small chunks and check for interruption between them. For blocking operations, use timeouts.")),
            h(b("Narzędzia", "Tools")),
            list(
              b("<strong>Qt Creator Debugger</strong> — stosy wszystkich wątków i punkty zatrzymania warunkowe.", "<strong>Qt Creator Debugger</strong> — stacks of all threads and conditional breakpoints."),
              b("<strong>ThreadSanitizer</strong> — wykrywa wyścigi danych w buildzie z Clang/GCC.", "<strong>ThreadSanitizer</strong> — detects data races in a Clang/GCC build."),
              b("<strong>AddressSanitizer</strong> — wykrywa użycie po zwolnieniu i przepełnienia buforów.", "<strong>AddressSanitizer</strong> — detects use-after-free and buffer overflows."),
              b("<strong>qCDebug z kategoriami</strong> — logowanie z nazwą wątku i znacznikiem czasu.", "<strong>qCDebug with categories</strong> — logging with the thread name and a timestamp."),
              b("<strong>QElapsedTimer</strong> — mierzenie czasu operacji bez wpływu na logikę.", "<strong>QElapsedTimer</strong> — timing operations without affecting the logic.")
            ),
            note(b("Kolejność niszczenia", "Destruction order"), b("QThread powinien zostać zniszczony po zakończeniu pracy. Zniszczenie działającego QThread kończy się ostrzeżeniem i może przerwać wątek w niebezpiecznym momencie. Zawsze łącz finished z deleteLater lub jawnie czekaj.", "A QThread should be destroyed after it has finished its work. Destroying a running QThread produces a warning and may terminate the thread at a dangerous moment. Always connect finished to deleteLater or wait explicitly.")),
            tip(b("Reprodukuj przez obciążenie", "Reproduce under load"), b("Wiele wyścigów ujawnia się dopiero pod obciążeniem. Uruchamiaj testy z wieloma wątkami, na wolniejszym dysku i z włączonymi sanitizerami. Pojedyncze przejście testu prawie nic nie dowodzi.", "Many races only show up under load. Run tests with many threads, on a slower disk and with sanitizers enabled. A single passing test proves almost nothing.")),
            warn(b("Nie używaj terminate() ani zabijania wątku, jeśli nie masz absolutnej konieczności. Zabity wątek może pozostawić zamki, połowicznie zapisane dane i uszkodzone zasoby. Kooperacyjne zakończenie jest jedyną bezpieczną strategią.", "Do not use terminate() or kill a thread unless you absolutely must. A killed thread can leave locks held, data half-written and resources corrupted. Cooperative termination is the only safe strategy.")),
            exercise(b("Zamknięcie pod presją", "Shutdown under pressure"), b("Uruchom zadanie w tle, a następnie zamknij okno w trakcie pracy. Dodaj requestInterruption, oczekiwanie z limitem i logi. Sprawdź, że aplikacja kończy się czysto, bez ostrzeżeń Qt o zniszczeniu działającego wątku.", "Start a background task and then close the window while it is running. Add requestInterruption, a wait with a timeout and logs. Verify that the application exits cleanly, with no Qt warnings about destroying a running thread."), b("Zamknięcie nie blokuje na zawsze", "Shutdown does not block forever"), b("Brak ostrzeżeń o QThread", "No warnings about QThread"), b("Logi pokazują, który etap się zakończył", "The logs show which stage completed"))
          ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: wątki", "Knowledge check: threads"),
      questions: [
        { q: b("Co oznacza affinity obiektu QObject?", "What does the affinity of a QObject mean?"), options: [b("Jego priorytet wątku", "Its thread priority"), b("Przypisanie do wątku, w którym obsługiwane są jego zdarzenia i sloty", "Its association with the thread in which its events and slots are handled"), b("Liczbę połączeń sygnałów", "The number of signal connections"), b("Poziom dostępu do plików", "Its file access level")], answer: 1, explain: b("Affinity wiąże obiekt z wątkiem i jego pętlą zdarzeń. Slot obiektu wykonuje się w wątku, do którego obiekt należy.", "Affinity ties an object to a thread and its event loop. An object's slot executes in the thread the object belongs to.") },
        { q: b("Dlaczego worker przenoszony przez moveToThread nie powinien mieć rodzica?", "Why should a worker moved with moveToThread not have a parent?"), options: [b("Rodzic uniemożliwia przeniesienie do innego wątku", "A parent prevents moving it to another thread"), b("Rodzic zmienia typ obiektu", "A parent changes the object's type"), b("Rodzic blokuje sygnały", "A parent blocks signals"), b("Rodzic wymaga QML", "A parent requires QML")], answer: 0, explain: b("QObject z rodzicem nie może zostać przeniesiony do innego wątku. Worker powinien być samodzielnym obiektem, którym zarządzasz jawnie.", "A QObject with a parent cannot be moved to another thread. The worker should be a standalone object that you manage explicitly.") },
        { q: b("Który mechanizm jest najlepszy do przekazania wyniku z wątku roboczego do GUI?", "Which mechanism is best for passing a result from a worker thread to the GUI?"), options: [b("Bezpośrednie wywołanie metody widgetu", "A direct call to a widget method"), b("Sygnał z połączeniem kolejkowanym", "A signal with a queued connection"), b("Globalna zmienna", "A global variable"), b("QThread::terminate", "QThread::terminate")], answer: 1, explain: b("QueuedConnection przenosi wywołanie do pętli zdarzeń wątku GUI, gdzie dostęp do widgetów jest bezpieczny.", "QueuedConnection moves the call to the GUI thread's event loop, where access to widgets is safe.") },
        { q: b("Co robi QThread::requestInterruption()?", "What does QThread::requestInterruption() do?"), options: [b("Natychmiast zabija wątek", "It kills the thread immediately"), b("Ustawia flagę, którą worker powinien sprawdzać kooperacyjnie", "It sets a flag that the worker should check cooperatively"), b("Blokuje wątek GUI", "It blocks the GUI thread"), b("Restartuje pętlę zdarzeń", "It restarts the event loop")], answer: 1, explain: b("To kooperacyjna prośba. Wątek zakończy się dopiero wtedy, gdy jego kod sprawdzi flagę i sam wyjdzie z pętli.", "It is a cooperative request. The thread finishes only when its code checks the flag and exits the loop on its own.") }
      ]
    }
  });
})();
