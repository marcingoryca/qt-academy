/* SIGNAL — kurs 06: Wątki i współbieżność */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "watki",
    title: "Wątki i współbieżność",
    subtitle: "QThread, affinity i praca w tle bez zamrażania interfejsu.",
    level: "Zaawansowany",
    hours: 4,
    palette: ["#ea580c", "#eab308"],
    motif: "threads",
    icon: "refresh",
    description: "Model wątków Qt: pętla zdarzeń w każdym wątku, affinity obiektów, moveToThread, połączenia kolejkowane, mutexy i QtConcurrent. Kurs kładzie nacisk na bezpieczne zamykanie i unikanie wyścigów.",
    outcomes: [
      "Rozumiesz affinity obiektów i rolę pętli zdarzeń w wątku.",
      "Bezpiecznie komunikujesz wątek roboczy z GUI.",
      "Używasz QtConcurrent, puli wątków i poprawnie kończysz pracę."
    ],
    modules: [
      {
        title: "Model współbieżności",
        lessons: [
          l("v6-01", "QThread i affinity obiektów", 60, 60, "Dlaczego QThread to nie wątek roboczy i jak działa moveToThread.", [
            lead("W Qt wątek to nie obiekt QThread. QThread jest uchwytem do wątku systemowego i zarządza jego pętlą zdarzeń. Kod, który ma działać w tle, umieszcza się w obiekcie przeniesionym do tego wątku."),
            p("Każdy wątek Qt może mieć własną pętlę zdarzeń, uruchamianą przez <code>QThread::exec()</code>. Obiekty QObject mają affinity — przypisanie do konkretnego wątku. Sygnały i timery obiektu są obsługiwane w wątku, do którego obiekt należy. Jeśli obiekt żyje w wątku GUI, jego sloty wykonują się w GUI, nawet gdy sygnał nadano z innego wątku."),
            h("Wzorzec worker + moveToThread"),
            code("C++", "obiekt roboczy w osobnym wątku", `class Worker : public QObject {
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
            p("Obiekt <code>worker</code> nie ma rodzica, ponieważ obiekt z rodzicem nie może zostać przeniesiony do innego wątku. Po zakończeniu pracy worker usuwa się przez <code>deleteLater</code> w swoim wątku, a wątek kończy pętlę przez <code>quit</code>. To najbezpieczniejszy schemat dla długotrwałych zadań."),
            list(
              "<strong>moveToThread</strong> — przenosi affinity obiektu; nie przenosi jego dzieci.",
              "<strong>start()</strong> — uruchamia wątek i jego pętlę zdarzeń.",
              "<strong>quit()</strong> — prosi pętlę o zakończenie po bieżących zdarzeniach.",
              "<strong>wait()</strong> — czeka na zakończenie wątku; nie wywołuj z wątku GUI bez potrzeby.",
              "<strong>requestInterruption()</strong> — kooperacyjna prośba o przerwanie pracy."
            ),
            note("Dziedziczenie po QThread", "Można nadpisać run(), ale wtedy zwykle rezygnujesz z pętli zdarzeń i sygnałów w tym wątku. Dla zadań sterowanych zdarzeniami preferuj moveToThread. Dziedziczenie ma sens dla bardzo prostych, jednorazowych pętli."),
            tip("Nazywaj wątki", "Ustaw <code>QThread::setObjectName()</code> i nazwę wątku systemowego. W logach i debuggerze od razu zobaczysz, który wątek wykonał daną operację. To oszczędza godziny przy analizie wyścigów."),
            warn("Nie twórz widgetów ani nie dotykaj GUI z wątku roboczego. QWidget nie jest thread-safe. Jedynym bezpiecznym sposobem jest wysłanie sygnału lub zadania do wątku GUI."),
            exercise("Worker z postępem", "Zbuduj aplikację z przyciskiem Start, paskiem postępu i przyciskiem Anuluj. Praca odbywa się w workerze przeniesionym do QThread, a postęp trafia do GUI przez połączenie kolejkowane. Sprawdź, że zamknięcie okna kończy wątek.", "GUI pozostaje responsywne", "Anulowanie jest kooperacyjne", "Wątek kończy się bez ostrzeżeń")
          ]),
          l("v6-02", "Komunikacja i synchronizacja", 60, 60, "Połączenia kolejkowane, mutexy, blokady odczytu i pułapki współdzielonego stanu.", [
            lead("Współbieżność jest bezpieczna wtedy, gdy dane mają jasnego właściciela, a komunikacja odbywa się przez wąskie, dobrze zdefiniowane kanały. W Qt najwygodniejszym kanałem są sygnały z połączeniem kolejkowanym."),
            p("Połączenie kolejkowane kopiuje argumenty i umieszcza zdarzenie w kolejce wątku odbiorcy. Nadawca nie czeka. To naturalny sposób przekazywania wyników z pracy w tle do GUI. Trzeba jednak pamiętać, że argumenty muszą być kopiowalne i znane systemowi meta-typów."),
            code("C++", "wynik z wątku do GUI", `struct Wynik {
    QString sciezka;
    qint64 rozmiar = 0;
};
Q_DECLARE_METATYPE(Wynik)

connect(worker, &Worker::wynikGotowy,
        this, &Okno::dodajWynik,
        Qt::QueuedConnection);

// Slot w Okno wykonuje się w wątku GUI.
// Worker nie dotyka modelu ani widgetów.`),
            h("Blokady"),
            list(
              "<strong>QMutex</strong> — wzajemne wykluczenie; najprostsza ochrona współdzielonego stanu.",
              "<strong>QMutexLocker</strong> — RAII; odblokowuje nawet przy wyjątku lub wczesnym return.",
              "<strong>QReadWriteLock</strong> — wielu czytelników albo jeden pisarz; dobre dla rzadkich zapisów.",
              "<strong>QSemaphore</strong> — ograniczanie liczby jednoczesnych operacji.",
              "<strong>QAtomicInt / std::atomic</strong> — pojedyncze operacje bez blokady; nie zastępują logiki transakcji."
            ),
            code("C++", "mutex i RAII", `class Bufor {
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
            p("Mutex chroni tylko wtedy, gdy każdy dostęp do danych przechodzi przez tę samą blokadę. Jeśli jedna metoda czyta bez blokady, wyścig nadal istnieje. Zasada jest prosta: współdzielony stan albo jest niezmienny, albo zawsze chroniony, albo do niego nie sięgasz z wielu wątków."),
            note("GUI nie jest thread-safe", "Wątki robocze nie mogą wywoływać metod QWidget ani modeli powiązanych z widokiem. Wyjątkiem są operacje jawnie zaprojektowane jako thread-safe, ale takich w GUI jest bardzo mało. Używaj sygnałów."),
            tip("Preferuj przekazywanie wartości", "Zamiast współdzielić duży obiekt między wątkami, przekazuj kopię lub niezmienny wynik. Im mniej współdzielonego stanu, tym mniej blokad i wyścigów."),
            warn("Zakleszczenie najczęściej powstaje, gdy dwie blokady są zdobywane w różnej kolejności. Ustal globalny porządek blokad albo połącz dane w jedną strukturę chronioną jednym mutexem."),
            exercise("Współdzielony licznik", "Napisz program, w którym kilka wątków zwiększa licznik. Najpierw bez synchronizacji, potem z QMutex, a na końcu z atomikiem. Uruchom wielokrotnie i porównaj wyniki. Opisz, dlaczego bez synchronizacji wynik bywa błędny.", "Blokada obejmuje całą operację logiczną", "Atomik nie jest używany do złożonych inwariantów", "Brak wyścigu potwierdzony testem")
          ])
        ]
      },
      {
        title: "Zadania i zamykanie",
        lessons: [
          l("v6-03", "QtConcurrent i pula wątków", 55, 60, "Mapowanie, filtrowanie i QFutureWatcher bez ręcznego zarządzania wątkami.", [
            lead("Nie każde zadanie wymaga własnego QThread. QtConcurrent uruchamia funkcje w globalnej puli wątków i zwraca QFuture, który pozwala śledzić postęp oraz odebrać wynik."),
            p("Pula wątków jest dobrym rozwiązaniem dla wielu krótkich zadań: przetwarzania obrazów, parsowania plików, obliczeń na kolekcjach. Nie nadaje się do zadań, które muszą mieć własną pętlę zdarzeń i stałą tożsamość wątku — tam lepszy jest jawny QThread z workerem."),
            code("C++", "QtConcurrent z watcher", `auto *watcher = new QFutureWatcher<QImage>(this);

connect(watcher, &QFutureWatcher<QImage>::finished, this, [watcher] {
    const QImage wynik = watcher->result();
    pokazObraz(wynik);
    watcher->deleteLater();
});

const QImage wejscie = wczytajObraz();
watcher->setFuture(QtConcurrent::run([wejscie] {
    return przetworz(wejscie); // ciężka operacja poza GUI
}));`),
            h("Mapowanie i filtrowanie"),
            p("<code>QtConcurrent::mapped</code> przekształca każdy element kolekcji, a <code>filtered</code> wybiera elementy spełniające predykat. Wyniki są dostępne przez iterator QFuture. W Qt 6 wygodnie używać <code>QFuture::then</code> do łańcuchowego przetwarzania, ale nadal trzeba pamiętać o wątku, w którym wykonuje się kontynuacja."),
            list(
              "<strong>run</strong> — jedno zadanie w puli.",
              "<strong>mapped</strong> — transformacja całej kolekcji.",
              "<strong>filtered</strong> — selekcja elementów.",
              "<strong>mappedReduced</strong> — transformacja i agregacja w jednym przebiegu.",
              "<strong>QFutureWatcher</strong> — sygnały postępu i zakończenia w świecie QObject."
            ),
            note("Rozmiar puli", "Globalna pula ma limit wynikający z liczby rdzeni. Możesz go zmienić przez QThreadPool::globalInstance()->setMaxThreadCount(), ale rzadko jest to potrzebne. Zbyt duża liczba wątków zwiększa narzut i zużycie pamięci."),
            tip("Zadania powinny być krótkie", "Długie zadanie w puli blokuje jeden z wątków dla innych zadań. Jeśli operacja trwa minuty, rozważ osobny QThread albo podział na etapy z możliwością anulowania."),
            warn("QFuture nie jest magicznym anulowaniem. cancel() działa kooperacyjnie i nie zabije wątku w środku operacji. Twoja funkcja musi sprawdzać stan anulowania i kończyć się w kontrolowanym punkcie."),
            exercise("Przetwarzanie wsadowe", "Użyj QtConcurrent::mapped do przetworzenia listy plików tekstowych (np. policzenia linii). Połącz QFutureWatcher z paskiem postępu i etykietą wyniku. Sprawdź, że GUI nie zamarza przy dużym zestawie.", "GUI pozostaje responsywne", "Postęp jest aktualizowany", "Błąd jednego pliku nie psuje całego wyniku")
          ]),
          l("v6-04", "Bezpieczne zamykanie i debugowanie", 60, 60, "Anulowanie, kolejność niszczenia i narzędzia, które pokazują wyścigi.", [
            lead("Aplikacja wielowątkowa jest poprawna dopiero wtedy, gdy potrafi się zamknąć. Wiele błędów pojawia się nie przy starcie, lecz przy zamykaniu okna, gdy wątki nadal pracują, a obiekty już znikają."),
            p("Zamknięcie powinno być sekwencją jawnych kroków: zatrzymanie przyjmowania nowej pracy, poinformowanie workerów o przerwaniu, oczekiwanie na zakończenie, rozłączenie sygnałów i dopiero potem zniszczenie obiektów. Każdy z tych kroków może się nie udać, więc potrzebny jest limit czasu i logowanie."),
            h("Kooperacyjne anulowanie"),
            code("C++", "przerwanie i bezpieczne zamknięcie", `void Okno::zamknij()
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
            p("Flaga przerwania jest tylko prośbą. Jeśli worker wykonuje długie, niepodzielne obliczenie, nie zareaguje, dopóki go nie skończy. Projektuj pracę w małych porcjach i sprawdzaj przerwanie między nimi. Dla operacji blokujących użyj limitów czasu."),
            h("Narzędzia"),
            list(
              "<strong>Qt Creator Debugger</strong> — stosy wszystkich wątków i punkty zatrzymania warunkowe.",
              "<strong>ThreadSanitizer</strong> — wykrywa wyścigi danych w buildzie z Clang/GCC.",
              "<strong>AddressSanitizer</strong> — wykrywa użycie po zwolnieniu i przepełnienia buforów.",
              "<strong>qCDebug z kategoriami</strong> — logowanie z nazwą wątku i znacznikiem czasu.",
              "<strong>QElapsedTimer</strong> — mierzenie czasu operacji bez wpływu na logikę."
            ),
            note("Kolejność niszczenia", "QThread powinien zostać zniszczony po zakończeniu pracy. Zniszczenie działającego QThread kończy się ostrzeżeniem i może przerwać wątek w niebezpiecznym momencie. Zawsze łącz finished z deleteLater lub jawnie czekaj."),
            tip("Reprodukuj przez obciążenie", "Wiele wyścigów ujawnia się dopiero pod obciążeniem. Uruchamiaj testy z wieloma wątkami, na wolniejszym dysku i z włączonymi sanitizerami. Pojedyncze przejście testu prawie nic nie dowodzi."),
            warn("Nie używaj terminate() ani zabijania wątku, jeśli nie masz absolutnej konieczności. Zabity wątek może pozostawić zamki, połowicznie zapisane dane i uszkodzone zasoby. Kooperacyjne zakończenie jest jedyną bezpieczną strategią."),
            exercise("Zamknięcie pod presją", "Uruchom zadanie w tle, a następnie zamknij okno w trakcie pracy. Dodaj requestInterruption, oczekiwanie z limitem i logi. Sprawdź, że aplikacja kończy się czysto, bez ostrzeżeń Qt o zniszczeniu działającego wątku.", "Zamknięcie nie blokuje na zawsze", "Brak ostrzeżeń o QThread", "Logi pokazują, który etap się zakończył")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: wątki",
      questions: [
        { q: "Co oznacza affinity obiektu QObject?", options: ["Jego priorytet wątku", "Przypisanie do wątku, w którym obsługiwane są jego zdarzenia i sloty", "Liczbę połączeń sygnałów", "Poziom dostępu do plików"], answer: 1, explain: "Affinity wiąże obiekt z wątkiem i jego pętlą zdarzeń. Slot obiektu wykonuje się w wątku, do którego obiekt należy." },
        { q: "Dlaczego worker przenoszony przez moveToThread nie powinien mieć rodzica?", options: ["Rodzic uniemożliwia przeniesienie do innego wątku", "Rodzic zmienia typ obiektu", "Rodzic blokuje sygnały", "Rodzic wymaga QML"], answer: 0, explain: "QObject z rodzicem nie może zostać przeniesiony do innego wątku. Worker powinien być samodzielnym obiektem, którym zarządzasz jawnie." },
        { q: "Który mechanizm jest najlepszy do przekazania wyniku z wątku roboczego do GUI?", options: ["Bezpośrednie wywołanie metody widgetu", "Sygnał z połączeniem kolejkowanym", "Globalna zmienna", "QThread::terminate"], answer: 1, explain: "QueuedConnection przenosi wywołanie do pętli zdarzeń wątku GUI, gdzie dostęp do widgetów jest bezpieczny." },
        { q: "Co robi QThread::requestInterruption()?", options: ["Natychmiast zabija wątek", "Ustawia flagę, którą worker powinien sprawdzać kooperacyjnie", "Blokuje wątek GUI", "Restartuje pętlę zdarzeń"], answer: 1, explain: "To kooperacyjna prośba. Wątek zakończy się dopiero wtedy, gdy jego kod sprawdzi flagę i sam wyjdzie z pętli." }
      ]
    }
  });
})();
