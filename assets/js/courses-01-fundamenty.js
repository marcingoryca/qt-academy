/* SIGNAL — kurs 01: Fundamenty Qt */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "fundamenty",
    title: "Fundamenty Qt",
    subtitle: "Jak myśli aplikacja Qt: obiekty, pętla zdarzeń, CMake i pierwsze okno.",
    level: "Podstawy",
    hours: 3,
    palette: ["#0e9f6e", "#06b6d4"],
    motif: "window",
    icon: "compass",
    description: "Model mentalny Qt, rola QObject, drzewo własności, pętla zdarzeń i poprawny projekt CMake. Kurs prowadzi od pustego katalogu do świadomie zbudowanej aplikacji okienkowej — bez ukrywania tego, co Qt robi pod spodem.",
    outcomes: [
      "Rozumiesz, czym Qt różni się od zwykłej biblioteki GUI.",
      "Znasz rolę QObject, rodzicielstwa i pętli zdarzeń.",
      "Konfigurujesz projekt CMake z Qt 6 i uruchamiasz pierwsze okno."
    ],
    modules: [
      {
        title: "Model mentalny",
        lessons: [
          l("v1-01", "Czym jest Qt i jak myśli aplikacja", 50, 60, "Framework obiektowy, pętla zdarzeń i drzewo własności — trzy idee, które wyjaśniają resztę.", [
            lead("Qt nie jest biblioteką do rysowania okien. To framework obiektowy, w którym interfejs, dane, sieć i wątki mówią wspólnym językiem sygnałów, zdarzeń i hierarchii obiektów."),
            p("Większość bibliotek GUI udostępnia zestaw klas do budowania interfejsu i zostawia resztę architektury programiście. Qt idzie dalej: dostarcza model obiektowy z introspekcją, mechanizm komunikacji, system własności, abstrakcję urządzeń wejścia, sieci, baz danych i renderowania. Dzięki temu jeden spójny zestaw pojęć wystarcza od małego narzędzia po dużą aplikację desktopową."),
            h("Framework, nie pojedyncza biblioteka"),
            p("Qt dzieli się na moduły. Możesz używać tylko tych, których potrzebujesz — i to jest normalna praktyka. Aplikacja konsolowa nie musi linkować modułu Widgets, a serwer sieciowy nie potrzebuje Qt Quick."),
            list(
              "<strong>Qt Core</strong> — QObject, sygnały, własności, timery, kontenery, wątki, pliki i JSON.",
              "<strong>Qt Gui</strong> — okna, obrazy, fonty, zdarzenia wejścia i kontekst OpenGL/Vulkan.",
              "<strong>Qt Widgets</strong> — klasyczny interfejs: przyciski, layouty, tabele, dialogi.",
              "<strong>Qt Quick / QML</strong> — deklaratywny interfejs i scena renderowana przez GPU.",
              "<strong>Qt Network, Sql, Multimedia, Test</strong> — kolejne warstwy dokładane w miarę potrzeb."
            ),
            h("Wszystko kręci się wokół pętli zdarzeń"),
            p("Aplikacja Qt nie wykonuje jednej długiej funkcji main, która rysuje okno i kończy pracę. Tworzy obiekty, a następnie wchodzi w pętlę zdarzeń. Pętla odbiera komunikaty systemu, timery, dane z sieci i sygnały, a potem rozdziela je do właściwych obiektów. Dopóki pętla działa, interfejs pozostaje responsywny."),
            code("C++", "najmniejsza aplikacja okienkowa", `#include <QApplication>
#include <QWidget>

int main(int argc, char *argv[])
{
    QApplication app(argc, argv);

    QWidget window;
    window.setWindowTitle("Pierwsze okno");
    window.resize(640, 400);
    window.show();

    return app.exec();
}`),
            p("Wywołanie <code>app.exec()</code> uruchamia pętlę i zwraca kod zakończenia dopiero wtedy, gdy aplikacja zostanie zamknięta. Każde zdarzenie — kliknięcie, naciśnięcie klawisza, upływ timera — przechodzi przez tę pętlę. Dlatego długie obliczenia wykonywane w wątku GUI zamrażają cały interfejs: pętla nie może wtedy odebrać kolejnych zdarzeń."),
            h("Drzewo obiektów zamiast ręcznego delete"),
            p("QObject potrafi mieć rodzica. Rodzic przejmuje odpowiedzialność za zniszczenie dzieci: gdy sam zostanie zniszczony, zniszczy je w bezpiecznej kolejności. To nie jest garbage collector — to jawna hierarchia własności, którą projektujesz razem z interfejsem."),
            code("C++", "własność przez rodzica", `QWidget *panel = new QWidget(&window);   // panel należy do window
auto *label = new QLabel("Gotowe", panel); // label należy do panel

// Nie wywołujesz delete dla panel ani label.
// window zniszczy panel, a panel zniszczy label.`),
            note("Własność to nie magia", "Rodzic zniszczy dziecko tylko wtedy, gdy dziecko zostało utworzone jako obiekt potomny. Obiekt na stosie, inteligentny wskaźnik i QObject w drzewie własności to trzy różne strategie — nie mieszaj ich bez powodu."),
            tip("Zacznij od QCoreApplication", "Jeśli uczysz się mechanizmów Qt, napisz najpierw aplikację konsolową z QCoreApplication. Zobaczysz pętlę zdarzeń i sygnały bez komplikacji związanych z oknami i stylem systemowym."),
            warn("Nie blokuj wątku GUI. Wywołanie sleep, pętla oczekująca na sieć albo ciężkie obliczenia w slocie zatrzymują pętlę zdarzeń. Okno przestaje się odświeżać, a system może oznaczyć aplikację jako zawieszoną."),
            exercise("Mapa własności", "Utwórz w Qt Creator projekt aplikacji Widgets. Dodaj okno główne, wewnątrz niego panel i kilka etykiet, a następnie prześledź w debuggerze, kto jest czyim rodzicem. Zapisz w notatkach trzy obiekty i ich właścicieli.", "Wiesz, który obiekt jest korzeniem drzewa", "Rozumiesz, dlaczego nie wywołujesz delete dla dzieci", "Umiesz wskazać moment zakończenia pętli zdarzeń")
          ]),
          l("v1-02", "Środowisko: Qt Creator, CMake i kit", 55, 60, "Instalacja, kit kompilatora i CMakeLists, który naprawdę działa.", [
            lead("Qt to nie tylko biblioteka — to także łańcuch narzędzi. Zanim napiszesz pierwszą linię kodu, musisz wiedzieć, czym jest kit, dlaczego CMake jest dziś domyślnym systemem budowania i co robi generator MOC."),
            p("Współczesny projekt Qt 6 najczęściej składa się z czterech elementów: kompilatora, systemu budowania CMake, bibliotek Qt oraz narzędzi pomocniczych uruchamianych w czasie kompilacji — MOC, RCC i UIC. Qt Creator jest wygodnym frontendem do tego zestawu, ale nie jest jedynym możliwym środowiskiem."),
            h("Kit: kompletny zestaw do budowania"),
            p("Kit w Qt Creator to para kompilatora i wersji Qt, uzupełniona o generator i katalog budowania. Jeden komputer może mieć kilka kitów: Qt 6 z MinGW, Qt 6 z MSVC, Qt 5 do starszego projektu. Wybór kita decyduje o tym, jakie biblioteki zostaną podlinkowane i czy aplikacja uruchomi się w danej konfiguracji."),
            list(
              "<strong>Kompilator</strong> — MSVC, MinGW lub Clang; musi być zgodny z daną wersją Qt.",
              "<strong>Qt</strong> — wersja i architektura bibliotek, np. Qt 6.8 MSVC 2022 64-bit.",
              "<strong>CMake</strong> — konfiguruje projekt i generuje pliki budowania.",
              "<strong>Generator</strong> — Ninja albo Visual Studio; wpływa na szybkość i debugowanie."
            ),
            h("Minimalny CMakeLists w Qt 6"),
            p("Nowoczesny projekt Qt nie potrzebuje ręcznego ustawiania MOC ani listy plików nagłówkowych. Wystarczy włączyć automoc i zadeklarować target. Qt 6 udostępnia polecenia, które robią to czytelnie."),
            code("CMake", "CMakeLists.txt", `cmake_minimum_required(VERSION 3.21)

project(PierwszaAplikacja VERSION 1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_AUTOMOC ON)

find_package(Qt6 REQUIRED COMPONENTS Widgets)

qt_standard_project_setup()
qt_add_executable(pierwsza_aplikacja
    main.cpp
    mainwindow.cpp
    mainwindow.h
)

target_link_libraries(pierwsza_aplikacja PRIVATE Qt6::Widgets)`),
            p("Polecenie <code>qt_standard_project_setup()</code> ustawia sensowne domyślne wartości dla projektu Qt, między innymi automoc. <code>qt_add_executable()</code> tworzy target i przygotowuje go pod aplikację z interfejsem. Linkowanie do <code>Qt6::Widgets</code> wnosi nie tylko kod biblioteki, ale też wymagane definicje i ścieżki nagłówków."),
            h("MOC: dlaczego pliki nagłówkowe są ważne"),
            p("Klasy z <code>Q_OBJECT</code> wymagają wygenerowania dodatkowego kodu: tablicy metadanych, informacji o sygnałach i slotach oraz funkcji <code>qt_metacall</code>. Robi to MOC. CMake z włączonym automoc skanuje pliki, uruchamia generator i dołącza wynik do kompilacji. Jeśli pominiesz <code>Q_OBJECT</code>, połączenia sygnałów mogą się skompilować, ale nie zadziałają w czasie działania — dlatego ten błąd jest tak mylący."),
            note("Qt 6 i CMake wersje targetów", "W Qt 6 targety mają nazwy Qt6::Widgets, Qt6::Core, Qt6::Quick. W Qt 5 było to Qt5::Widgets. Mieszanie obu wersji w jednym projekcie kończy się błędami linkowania i niezdefiniowanym zachowaniem."),
            tip("Buduj poza źródłami", "Katalog build powinien leżeć obok katalogu projektu, nie w nim. Dzięki temu możesz mieć równolegle build debug i release, a czyszczenie projektu nie usuwa źródeł."),
            warn("Jeśli Qt Creator widzi kit, ale projekt się nie konfiguruje, sprawdź kolejność: wersja CMake, ścieżka do Qt, kompilator i generator. Najczęstszy problem to kit wskazujący na inną architekturę niż zainstalowane biblioteki."),
            exercise("Pierwszy kit od zera", "Zainstaluj Qt 6 z komponentem Qt Creator i wybranym kompilatorem. Utwórz projekt CMake typu Widgets, zbuduj go w konfiguracji Debug i uruchom. Następnie zmień tytuł okna i sprawdź, że zmiana trafiła do działającej aplikacji.", "Kit jest kompletny i bez ostrzeżeń", "Build Debug kończy się sukcesem", "Aplikacja uruchamia się z poziomu Qt Creator")
          ])
        ]
      },
      {
        title: "Obiekty i zdarzenia",
        lessons: [
          l("v1-03", "QObject, hierarchia i cykl życia", 55, 60, "Rodzicielstwo, deleteLater, QPointer i zasady, które chronią przed wiszącymi wskaźnikami.", [
            lead("QObject jest fundamentem całego Qt: daje tożsamość, hierarchię, sygnały, własności i obsługę zdarzeń. Zrozumienie jego cyklu życia to warunek pisania kodu, który nie wysypuje się po zamknięciu okna."),
            p("Każdy obiekt QObject może mieć rodzica i listę dzieci. Hierarchia służy dwóm celom: organizuje logiczną strukturę aplikacji oraz określa własność pamięci. Gdy obiekt jest niszczony, Qt przechodzi przez jego dzieci i usuwa je bezpiecznie, aktualizując wskaźniki i rozłączając powiązania."),
            h("Rodzic bierze odpowiedzialność"),
            code("C++", "hierarchia obiektów", `auto *window = new QMainWindow;
auto *central = new QWidget(window);
window->setCentralWidget(central);

auto *layout = new QVBoxLayout(central);
auto *status = new QLabel("Gotowe", central);
auto *button = new QPushButton("Wykonaj", central);

layout->addWidget(status);
layout->addWidget(button);

window->show();`),
            p("W powyższym przykładzie <code>window</code> jest korzeniem. Zamknięcie okna i zniszczenie obiektu pociąga za sobą central, layout, etykietę i przycisk. Nie musisz pamiętać o każdym <code>delete</code> — ale musisz pamiętać, że obiekt nie może zniknąć wcześniej niż jego użytkownicy."),
            h("Kiedy używać deleteLater"),
            p("Bezpośrednie <code>delete this</code> wewnątrz slotu jest niebezpieczne: po powrocie z funkcji Qt może nadal odwoływać się do obiektu, który właśnie zniknął. <code>deleteLater()</code> odkłada zniszczenie do momentu, gdy pętla zdarzeń wróci do bezpiecznego punktu."),
            code("C++", "bezpieczne zakończenie obiektu", `connect(button, &QPushButton::clicked, window, [window] {
    window->setEnabled(false);
    window->deleteLater(); // zniszczenie po powrocie do pętli zdarzeń
});`),
            list(
              "<strong>Obiekt na stosie</strong> — życie ograniczone do zakresu; nie ustawiaj go jako dziecka obiektu o dłuższym życiu.",
              "<strong>Obiekt na stercie z rodzicem</strong> — najczęstszy wzorzec w drzewie interfejsu.",
              "<strong>Inteligentny wskaźnik</strong> — dobra opcja dla obiektów spoza drzewa QObject; nie łącz z rodzicem bez jasnej zasady.",
              "<strong>QPointer</strong> — wskaźnik, który sam zeruje się po zniszczeniu obiektu QObject."
            ),
            h("QPointer zamiast wiszącego wskaźnika"),
            p("Gdy przechowujesz referencję do obiektu, który może zostać zniszczony przez kogoś innego, użyj <code>QPointer</code>. To lekki wrapper sprawdzający, czy obiekt nadal istnieje. Nie przedłuża życia obiektu — tylko pozwala bezpiecznie zapytać, czy jeszcze jest."),
            code("C++", "strażnik cyklu życia", `QPointer<QLabel> statusLabel = new QLabel("Status", window);

// ... później, po potencjalnym zniszczeniu okna
if (statusLabel) {
    statusLabel->setText("Aktualny");
} else {
    // obiekt już nie istnieje, nie ma wiszącego wskaźnika
}`),
            note("QObject nie jest kopiowalny", "Klasa QObject ma wyłączony konstruktor kopiujący i operator przypisania. Wynika to z tożsamości obiektu, sygnałów i hierarchii. Jeśli potrzebujesz wartości, użyj zwykłej struktury lub klasy danych i przekazuj ją przez referencję lub wskaźnik."),
            tip("Zasada jednego właściciela", "Dla każdego obiektu ustal dokładnie jednego właściciela: rodzica QObject, inteligentny wskaźnik albo stos. Gdy własność jest niejasna, pojawiają się podwójne zwolnienia i wycieki."),
            warn("Usuwanie obiektu z jego własnego sygnału może zakończyć się crashem, jeśli połączenie jest bezpośrednie i Qt wróci do zniszczonego obiektu. Używaj deleteLater i nie wywołuj metod na obiekcie po zaplanowaniu jego zniszczenia."),
            exercise("Audyt własności", "Weź dowolny projekt Qt z przykładów. Wypisz drzewo obiektów okna głównego i zaznacz, kto jest właścicielem każdego elementu. Znajdź miejsce, w którym można zastąpić surowy wskaźnik przez QPointer, i uzasadnij decyzję.", "Drzewo ma jednego korzenia", "Każdy obiekt ma jednego właściciela", "Umiesz wyjaśnić różnicę między delete i deleteLater")
          ]),
          l("v1-04", "Zdarzenia, timery i pętla zdarzeń", 60, 60, "Jak zdarzenie trafia do obiektu, kiedy użyć event filter i dlaczego processEvents bywa pułapką.", [
            lead("Sygnały są wygodną warstwą nad zdarzeniami. Pod spodem Qt odbiera zdarzenia systemowe, zamienia je na obiekty QEvent i dostarcza do właściwych obiektów. Zrozumienie tej drogi pozwala świadomie reagować na wejście, czas i zmiany stanu."),
            p("Zdarzenie to dyskretny fakt: kliknięcie, naciśnięcie klawisza, wejście kursora, zmiana rozmiaru, upływ timera, odpowiedź sieciowa. Każde zdarzenie ma typ i często dodatkowe dane. QApplication odbiera je z platformy, a następnie przekazuje do obiektu, który jest celem."),
            h("Droga zdarzenia"),
            steps(
              "Platforma systemowa dostarcza komunikat do integracji Qt z systemem okien.",
              "QApplication zamienia go na obiekt QEvent i wywołuje notify().",
              "Filtry zdarzeń zainstalowane na obiekcie mają szansę przechwycić zdarzenie.",
              "Obiekt docelowy otrzymuje event() i deleguje do konkretnej metody, np. mousePressEvent().",
              "Jeśli zdarzenie nie zostanie zaakceptowane, może trafić do rodzica lub zostać zignorowane."
            ),
            code("C++", "event filter i timer", `class ActivityFilter : public QObject {
public:
    explicit ActivityFilter(QObject *parent = nullptr) : QObject(parent) {}

protected:
    bool eventFilter(QObject *watched, QEvent *event) override
    {
        if (event->type() == QEvent::MouseButtonPress) {
            qInfo() << "Kliknięto:" << watched;
        }
        return QObject::eventFilter(watched, event); // nie blokuj dalszej obsługi
    }
};

auto *filter = new ActivityFilter(window);
window->installEventFilter(filter);

QTimer::singleShot(1500, window, [window] {
    window->setWindowTitle("Minęło 1,5 s");
});`),
            p("Filtr zdarzeń jest przydatny, gdy chcesz obserwować lub przechwycić zachowanie istniejącego obiektu bez dziedziczenia po nim. Zwrócenie <code>true</code> oznacza „obsłużyłem, nie przekazuj dalej”, a <code>false</code> — „nie przeszkadzam”. Zbyt agresywne filtry potrafią zablokować standardowe zachowania widgetów."),
            h("Timery i czas"),
            list(
              "<strong>QTimer</strong> — powtarzalne lub jednorazowe zdarzenia czasowe w pętli zdarzeń.",
              "<strong>QTimer::singleShot</strong> — wygodne opóźnienie jednej akcji z kontekstem właściciela.",
              "<strong>QElapsedTimer</strong> — pomiar rzeczywistego czasu między punktami, niezależny od pętli.",
              "<strong>QDeadlineTimer</strong> — reprezentacja terminu, przydatna w API i kolejkach zadań."
            ),
            code("C++", "timer z kontekstem", `auto *timer = new QTimer(window);
timer->setInterval(1000);
timer->setTimerType(Qt::CoarseTimer);

connect(timer, &QTimer::timeout, window, [timer] {
    static int ticks = 0;
    ++ticks;
    qDebug() << "Tick" << ticks;
    if (ticks >= 5) {
        timer->stop();
    }
});

timer->start();`),
            note("Dokładność timerów", "Qt nie gwarantuje, że timer wywoła się dokładnie co do milisekundy. System może opóźnić zdarzenie, jeśli pętla jest zajęta. Do pomiaru czasu używaj QElapsedTimer, a nie liczby wywołań timera."),
            tip("Preferuj sygnały i timery", "Ręczne wywoływanie processEvents w środku algorytmu to prawie zawsze zły pomysł: pozwala pętli zdarzeń wejść w stan, którego nie kontrolujesz. Podziel pracę na mniejsze kroki i wracaj do pętli naturalnie."),
            warn("QCoreApplication::processEvents() może spowodować ponowne wejście do tego samego slotu, zamknięcie okna w trakcie operacji albo zmianę stanu, którego właśnie używasz. Jeśli musisz go użyć, zabezpiecz stan i dokładnie uzasadnij decyzję."),
            exercise("Licznik aktywności", "Dodaj do aplikacji filtr zdarzeń, który zlicza kliknięcia i naciśnięcia klawiszy, oraz timer, który co sekundę aktualizuje etykietę. Zadbaj, aby zamknięcie okna zatrzymało timer i usunęło filtr bez błędów.", "Filtr nie blokuje standardowych zdarzeń", "Timer zatrzymuje się przy zamknięciu", "Licznik nie powoduje wycieku pamięci")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: fundamenty",
      questions: [
        { q: "Co robi QApplication::exec()?", options: ["Rysuje okno główne", "Uruchamia pętlę zdarzeń i zwraca kod zakończenia po jej zakończeniu", "Kompiluje projekt", "Rejestruje wszystkie klasy w MOC"], answer: 1, explain: "exec() uruchamia pętlę zdarzeń. Aplikacja pozostaje w niej do zamknięcia, a zwrócona wartość trafia do funkcji main." },
        { q: "Kto odpowiada za zniszczenie obiektu QObject utworzonego z rodzicem?", options: ["Programista przez delete", "Garbage collector", "Rodzic w drzewie własności", "System operacyjny"], answer: 2, explain: "QObject tworzy hierarchię własności. Zniszczenie rodzica powoduje bezpieczne zniszczenie dzieci." },
        { q: "Dlaczego wewnątrz slotu lepiej użyć deleteLater() niż delete this?", options: ["deleteLater jest szybsze", "Odkłada zniszczenie do bezpiecznego punktu pętli zdarzeń", "delete this nie kompiluje się w Qt", "deleteLater czyści pamięć podręczną"], answer: 1, explain: "Po powrocie ze slotu Qt może jeszcze korzystać z obiektu. deleteLater odkłada zniszczenie do momentu, w którym pętla zdarzeń jest bezpieczna." },
        { q: "Czym jest kit w Qt Creator?", options: ["Motyw kolorystyczny edytora", "Zestaw kompilatora, wersji Qt i generatora do budowania", "Plugin do formatowania kodu", "Katalog z zasobami aplikacji"], answer: 1, explain: "Kit łączy kompilator, biblioteki Qt i system budowania. Kit decyduje o tym, z czym i jak budowany jest projekt." }
      ]
    }
  });
})();
