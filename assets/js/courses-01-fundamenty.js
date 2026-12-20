/* SIGNAL — kurs 01: Fundamenty Qt / Qt foundations */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "fundamenty",
    title: b("Fundamenty Qt", "Qt foundations"),
    subtitle: b("Jak myśli aplikacja Qt: obiekty, pętla zdarzeń, CMake i pierwsze okno.", "How a Qt application thinks: objects, the event loop, CMake and the first window."),
    level: "Podstawy",
    hours: 3,
    palette: ["#0e9f6e", "#06b6d4"],
    motif: "window",
    icon: "compass",
    description: b(
      "Model mentalny Qt, rola QObject, drzewo własności, pętla zdarzeń i poprawny projekt CMake. Kurs prowadzi od pustego katalogu do świadomie zbudowanej aplikacji okienkowej — bez ukrywania tego, co Qt robi pod spodem.",
      "The Qt mental model, the role of QObject, the ownership tree, the event loop and a proper CMake project. The course takes you from an empty directory to a deliberately built windowed application — without hiding what Qt does underneath."
    ),
    outcomes: [
      b("Rozumiesz, czym Qt różni się od zwykłej biblioteki GUI.", "You understand how Qt differs from an ordinary GUI library."),
      b("Znasz rolę QObject, rodzicielstwa i pętli zdarzeń.", "You know the role of QObject, parenting and the event loop."),
      b("Konfigurujesz projekt CMake z Qt 6 i uruchamiasz pierwsze okno.", "You configure a CMake project with Qt 6 and run your first window.")
    ],
    modules: [
      {
        title: b("Model mentalny", "The mental model"),
        lessons: [
          l("v1-01", b("Czym jest Qt i jak myśli aplikacja", "What Qt is and how an application thinks"), 50, 60,
            b("Framework obiektowy, pętla zdarzeń i drzewo własności — trzy idee, które wyjaśniają resztę.", "An object-oriented framework, the event loop and the ownership tree — three ideas that explain the rest."), [
              lead(b(
                "Qt nie jest biblioteką do rysowania okien. To framework obiektowy, w którym interfejs, dane, sieć i wątki mówią wspólnym językiem sygnałów, zdarzeń i hierarchii obiektów.",
                "Qt is not a library for drawing windows. It is an object-oriented framework in which the UI, data, networking and threads share a common language of signals, events and object hierarchies."
              )),
              p(b(
                "Większość bibliotek GUI udostępnia zestaw klas do budowania interfejsu i zostawia resztę architektury programiście. Qt idzie dalej: dostarcza model obiektowy z introspekcją, mechanizm komunikacji, system własności, abstrakcję urządzeń wejścia, sieci, baz danych i renderowania. Dzięki temu jeden spójny zestaw pojęć wystarcza od małego narzędzia po dużą aplikację desktopową.",
                "Most GUI libraries provide a set of classes for building the interface and leave the rest of the architecture to the programmer. Qt goes further: it provides an object model with introspection, a communication mechanism, an ownership system, abstractions for input devices, networking, databases and rendering. As a result, one coherent set of concepts is enough from a small tool to a large desktop application."
              )),
              h(b("Framework, nie pojedyncza biblioteka", "A framework, not a single library")),
              p(b(
                "Qt dzieli się na moduły. Możesz używać tylko tych, których potrzebujesz — i to jest normalna praktyka. Aplikacja konsolowa nie musi linkować modułu Widgets, a serwer sieciowy nie potrzebuje Qt Quick.",
                "Qt is divided into modules. You can use only the ones you need — and that is normal practice. A console application does not need to link the Widgets module, and a network server does not need Qt Quick."
              )),
              list(
                b("<strong>Qt Core</strong> — QObject, sygnały, własności, timery, kontenery, wątki, pliki i JSON.",
                  "<strong>Qt Core</strong> — QObject, signals, properties, timers, containers, threads, files and JSON."),
                b("<strong>Qt Gui</strong> — okna, obrazy, fonty, zdarzenia wejścia i kontekst OpenGL/Vulkan.",
                  "<strong>Qt Gui</strong> — windows, images, fonts, input events and the OpenGL/Vulkan context."),
                b("<strong>Qt Widgets</strong> — klasyczny interfejs: przyciski, layouty, tabele, dialogi.",
                  "<strong>Qt Widgets</strong> — the classic interface: buttons, layouts, tables, dialogs."),
                b("<strong>Qt Quick / QML</strong> — deklaratywny interfejs i scena renderowana przez GPU.",
                  "<strong>Qt Quick / QML</strong> — a declarative interface and a GPU-rendered scene."),
                b("<strong>Qt Network, Sql, Multimedia, Test</strong> — kolejne warstwy dokładane w miarę potrzeb.",
                  "<strong>Qt Network, Sql, Multimedia, Test</strong> — further layers added as needed.")
              ),
              h(b("Wszystko kręci się wokół pętli zdarzeń", "Everything revolves around the event loop")),
              p(b(
                "Aplikacja Qt nie wykonuje jednej długiej funkcji main, która rysuje okno i kończy pracę. Tworzy obiekty, a następnie wchodzi w pętlę zdarzeń. Pętla odbiera komunikaty systemu, timery, dane z sieci i sygnały, a potem rozdziela je do właściwych obiektów. Dopóki pętla działa, interfejs pozostaje responsywny.",
                "A Qt application does not run one long main function that draws a window and exits. It creates objects and then enters the event loop. The loop receives system messages, timers, network data and signals, and then dispatches them to the right objects. As long as the loop is running, the interface stays responsive."
              )),
              code("C++", b("najmniejsza aplikacja okienkowa", "smallest windowed application"), `#include <QApplication>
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
              p(b(
                "Wywołanie <code>app.exec()</code> uruchamia pętlę i zwraca kod zakończenia dopiero wtedy, gdy aplikacja zostanie zamknięta. Każde zdarzenie — kliknięcie, naciśnięcie klawisza, upływ timera — przechodzi przez tę pętlę. Dlatego długie obliczenia wykonywane w wątku GUI zamrażają cały interfejs: pętla nie może wtedy odebrać kolejnych zdarzeń.",
                "The <code>app.exec()</code> call starts the loop and returns an exit code only when the application is closed. Every event — a click, a key press, a timer tick — passes through this loop. That is why long computations on the GUI thread freeze the whole interface: the loop cannot receive further events meanwhile."
              )),
              h(b("Drzewo obiektów zamiast ręcznego delete", "An object tree instead of manual delete")),
              p(b(
                "QObject potrafi mieć rodzica. Rodzic przejmuje odpowiedzialność za zniszczenie dzieci: gdy sam zostanie zniszczony, zniszczy je w bezpiecznej kolejności. To nie jest garbage collector — to jawna hierarchia własności, którą projektujesz razem z interfejsem.",
                "A QObject can have a parent. The parent takes responsibility for destroying its children: when it is destroyed itself, it destroys them in a safe order. This is not a garbage collector — it is an explicit ownership hierarchy that you design together with the interface."
              )),
              code("C++", b("własność przez rodzica", "ownership through a parent"), `QWidget *panel = new QWidget(&window);   // panel należy do window
auto *label = new QLabel("Gotowe", panel); // label należy do panel

// Nie wywołujesz delete dla panel ani label.
// window zniszczy panel, a panel zniszczy label.`),
              note(b("Własność to nie magia", "Ownership is not magic"), b(
                "Rodzic zniszczy dziecko tylko wtedy, gdy dziecko zostało utworzone jako obiekt potomny. Obiekt na stosie, inteligentny wskaźnik i QObject w drzewie własności to trzy różne strategie — nie mieszaj ich bez powodu.",
                "A parent destroys a child only when the child was created as its child object. A stack object, a smart pointer and a QObject in the ownership tree are three different strategies — do not mix them without reason."
              )),
              tip(b("Zacznij od QCoreApplication", "Start with QCoreApplication"), b(
                "Jeśli uczysz się mechanizmów Qt, napisz najpierw aplikację konsolową z QCoreApplication. Zobaczysz pętlę zdarzeń i sygnały bez komplikacji związanych z oknami i stylem systemowym.",
                "If you are learning Qt's mechanisms, first write a console application with QCoreApplication. You will see the event loop and signals without the complications of windows and system styling."
              )),
              warn(b(
                "Nie blokuj wątku GUI. Wywołanie sleep, pętla oczekująca na sieć albo ciężkie obliczenia w slocie zatrzymują pętlę zdarzeń. Okno przestaje się odświeżać, a system może oznaczyć aplikację jako zawieszoną.",
                "Do not block the GUI thread. A sleep call, a loop waiting for the network or heavy computation in a slot stops the event loop. The window stops repainting and the system may mark the application as not responding."
              )),
              exercise(b("Mapa własności", "Ownership map"), b(
                "Utwórz w Qt Creator projekt aplikacji Widgets. Dodaj okno główne, wewnątrz niego panel i kilka etykiet, a następnie prześledź w debuggerze, kto jest czyim rodzicem. Zapisz w notatkach trzy obiekty i ich właścicieli.",
                "Create a Widgets application project in Qt Creator. Add a main window, a panel inside it and several labels, then trace in the debugger who is whose parent. Write down three objects and their owners in your notes."
              ),
                b("Wiesz, który obiekt jest korzeniem drzewa", "You know which object is the root of the tree"),
                b("Rozumiesz, dlaczego nie wywołujesz delete dla dzieci", "You understand why you do not call delete on children"),
                b("Umiesz wskazać moment zakończenia pętli zdarzeń", "You can point out when the event loop ends")
              )
            ]),
          l("v1-02", b("Środowisko: Qt Creator, CMake i kit", "Environment: Qt Creator, CMake and a kit"), 55, 60,
            b("Instalacja, kit kompilatora i CMakeLists, który naprawdę działa.", "Installation, a compiler kit and a CMakeLists that actually works."), [
              lead(b(
                "Qt to nie tylko biblioteka — to także łańcuch narzędzi. Zanim napiszesz pierwszą linię kodu, musisz wiedzieć, czym jest kit, dlaczego CMake jest dziś domyślnym systemem budowania i co robi generator MOC.",
                "Qt is not just a library — it is also a toolchain. Before you write the first line of code, you need to know what a kit is, why CMake is today's default build system and what the MOC generator does."
              )),
              p(b(
                "Współczesny projekt Qt 6 najczęściej składa się z czterech elementów: kompilatora, systemu budowania CMake, bibliotek Qt oraz narzędzi pomocniczych uruchamianych w czasie kompilacji — MOC, RCC i UIC. Qt Creator jest wygodnym frontendem do tego zestawu, ale nie jest jedynym możliwym środowiskiem.",
                "A modern Qt 6 project usually consists of four elements: a compiler, the CMake build system, the Qt libraries and helper tools run at build time — MOC, RCC and UIC. Qt Creator is a convenient frontend for this set, but it is not the only possible environment."
              )),
              h(b("Kit: kompletny zestaw do budowania", "Kit: a complete build setup")),
              p(b(
                "Kit w Qt Creator to para kompilatora i wersji Qt, uzupełniona o generator i katalog budowania. Jeden komputer może mieć kilka kitów: Qt 6 z MinGW, Qt 6 z MSVC, Qt 5 do starszego projektu. Wybór kita decyduje o tym, jakie biblioteki zostaną podlinkowane i czy aplikacja uruchomi się w danej konfiguracji.",
                "A kit in Qt Creator is a compiler and Qt version pair, supplemented by a generator and a build directory. One computer can have several kits: Qt 6 with MinGW, Qt 6 with MSVC, Qt 5 for an older project. The choice of kit decides which libraries get linked and whether the application starts in a given configuration."
              )),
              list(
                b("<strong>Kompilator</strong> — MSVC, MinGW lub Clang; musi być zgodny z daną wersją Qt.",
                  "<strong>Compiler</strong> — MSVC, MinGW or Clang; it must match the given Qt version."),
                b("<strong>Qt</strong> — wersja i architektura bibliotek, np. Qt 6.8 MSVC 2022 64-bit.",
                  "<strong>Qt</strong> — library version and architecture, e.g. Qt 6.8 MSVC 2022 64-bit."),
                b("<strong>CMake</strong> — konfiguruje projekt i generuje pliki budowania.",
                  "<strong>CMake</strong> — configures the project and generates build files."),
                b("<strong>Generator</strong> — Ninja albo Visual Studio; wpływa na szybkość i debugowanie.",
                  "<strong>Generator</strong> — Ninja or Visual Studio; it affects speed and debugging.")
              ),
              h(b("Minimalny CMakeLists w Qt 6", "A minimal CMakeLists in Qt 6")),
              p(b(
                "Nowoczesny projekt Qt nie potrzebuje ręcznego ustawiania MOC ani listy plików nagłówkowych. Wystarczy włączyć automoc i zadeklarować target. Qt 6 udostępnia polecenia, które robią to czytelnie.",
                "A modern Qt project does not need manual MOC setup or a list of header files. It is enough to enable automoc and declare a target. Qt 6 provides commands that do this readably."
              )),
              code("CMake", b("CMakeLists.txt", "CMakeLists.txt"), `cmake_minimum_required(VERSION 3.21)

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
              p(b(
                "Polecenie <code>qt_standard_project_setup()</code> ustawia sensowne domyślne wartości dla projektu Qt, między innymi automoc. <code>qt_add_executable()</code> tworzy target i przygotowuje go pod aplikację z interfejsem. Linkowanie do <code>Qt6::Widgets</code> wnosi nie tylko kod biblioteki, ale też wymagane definicje i ścieżki nagłówków.",
                "The <code>qt_standard_project_setup()</code> command sets sensible defaults for a Qt project, including automoc. <code>qt_add_executable()</code> creates a target and prepares it for an application with a UI. Linking to <code>Qt6::Widgets</code> brings in not only the library code but also the required definitions and header paths."
              )),
              h(b("MOC: dlaczego pliki nagłówkowe są ważne", "MOC: why header files matter")),
              p(b(
                "Klasy z <code>Q_OBJECT</code> wymagają wygenerowania dodatkowego kodu: tablicy metadanych, informacji o sygnałach i slotach oraz funkcji <code>qt_metacall</code>. Robi to MOC. CMake z włączonym automoc skanuje pliki, uruchamia generator i dołącza wynik do kompilacji. Jeśli pominiesz <code>Q_OBJECT</code>, połączenia sygnałów mogą się skompilować, ale nie zadziałają w czasie działania — dlatego ten błąd jest tak mylący.",
                "Classes with <code>Q_OBJECT</code> require extra code to be generated: a metadata table, information about signals and slots, and the <code>qt_metacall</code> function. MOC does this. CMake with automoc enabled scans the files, runs the generator and includes the result in the build. If you omit <code>Q_OBJECT</code>, signal connections may compile but will not work at runtime — that is why this mistake is so confusing."
              )),
              note(b("Qt 6 i CMake wersje targetów", "Qt 6 and CMake target versions"), b(
                "W Qt 6 targety mają nazwy Qt6::Widgets, Qt6::Core, Qt6::Quick. W Qt 5 było to Qt5::Widgets. Mieszanie obu wersji w jednym projekcie kończy się błędami linkowania i niezdefiniowanym zachowaniem.",
                "In Qt 6 the targets are named Qt6::Widgets, Qt6::Core, Qt6::Quick. In Qt 5 it was Qt5::Widgets. Mixing both versions in one project results in link errors and undefined behaviour."
              )),
              tip(b("Buduj poza źródłami", "Build out of source"), b(
                "Katalog build powinien leżeć obok katalogu projektu, nie w nim. Dzięki temu możesz mieć równolegle build debug i release, a czyszczenie projektu nie usuwa źródeł.",
                "The build directory should sit next to the project directory, not inside it. That way you can have debug and release builds side by side, and cleaning the project does not delete the sources."
              )),
              warn(b(
                "Jeśli Qt Creator widzi kit, ale projekt się nie konfiguruje, sprawdź kolejność: wersja CMake, ścieżka do Qt, kompilator i generator. Najczęstszy problem to kit wskazujący na inną architekturę niż zainstalowane biblioteki.",
                "If Qt Creator sees the kit but the project fails to configure, check the chain: CMake version, path to Qt, compiler and generator. The most common problem is a kit pointing at a different architecture than the installed libraries."
              )),
              exercise(b("Pierwszy kit od zera", "Your first kit from scratch"), b(
                "Zainstaluj Qt 6 z komponentem Qt Creator i wybranym kompilatorem. Utwórz projekt CMake typu Widgets, zbuduj go w konfiguracji Debug i uruchom. Następnie zmień tytuł okna i sprawdź, że zmiana trafiła do działającej aplikacji.",
                "Install Qt 6 with the Qt Creator component and a compiler of your choice. Create a Widgets CMake project, build it in Debug configuration and run it. Then change the window title and verify that the change made it into the running application."
              ),
                b("Kit jest kompletny i bez ostrzeżeń", "The kit is complete and free of warnings"),
                b("Build Debug kończy się sukcesem", "The Debug build succeeds"),
                b("Aplikacja uruchamia się z poziomu Qt Creator", "The application starts from Qt Creator")
              )
            ])
        ]
      },
      {
        title: b("Obiekty i zdarzenia", "Objects and events"),
        lessons: [
          l("v1-03", b("QObject, hierarchia i cykl życia", "QObject, hierarchy and lifetime"), 55, 60,
            b("Rodzicielstwo, deleteLater, QPointer i zasady, które chronią przed wiszącymi wskaźnikami.", "Parenting, deleteLater, QPointer and the rules that protect you from dangling pointers."), [
              lead(b(
                "QObject jest fundamentem całego Qt: daje tożsamość, hierarchię, sygnały, własności i obsługę zdarzeń. Zrozumienie jego cyklu życia to warunek pisania kodu, który nie wysypuje się po zamknięciu okna.",
                "QObject is the foundation of all of Qt: it provides identity, hierarchy, signals, properties and event handling. Understanding its lifetime is a prerequisite for writing code that does not crash after the window closes."
              )),
              p(b(
                "Każdy obiekt QObject może mieć rodzica i listę dzieci. Hierarchia służy dwóm celom: organizuje logiczną strukturę aplikacji oraz określa własność pamięci. Gdy obiekt jest niszczony, Qt przechodzi przez jego dzieci i usuwa je bezpiecznie, aktualizując wskaźniki i rozłączając powiązania.",
                "Every QObject can have a parent and a list of children. The hierarchy serves two purposes: it organises the application's logical structure and determines memory ownership. When an object is destroyed, Qt walks its children and deletes them safely, updating pointers and disconnecting bindings."
              )),
              h(b("Rodzic bierze odpowiedzialność", "The parent takes responsibility")),
              code("C++", b("hierarchia obiektów", "object hierarchy"), `auto *window = new QMainWindow;
auto *central = new QWidget(window);
window->setCentralWidget(central);

auto *layout = new QVBoxLayout(central);
auto *status = new QLabel("Gotowe", central);
auto *button = new QPushButton("Wykonaj", central);

layout->addWidget(status);
layout->addWidget(button);

window->show();`),
              p(b(
                "W powyższym przykładzie <code>window</code> jest korzeniem. Zamknięcie okna i zniszczenie obiektu pociąga za sobą central, layout, etykietę i przycisk. Nie musisz pamiętać o każdym <code>delete</code> — ale musisz pamiętać, że obiekt nie może zniknąć wcześniej niż jego użytkownicy.",
                "In the example above, <code>window</code> is the root. Closing the window and destroying the object takes central, the layout, the label and the button with it. You do not have to remember every <code>delete</code> — but you do have to remember that an object must not disappear before its users."
              )),
              h(b("Kiedy używać deleteLater", "When to use deleteLater")),
              p(b(
                "Bezpośrednie <code>delete this</code> wewnątrz slotu jest niebezpieczne: po powrocie z funkcji Qt może nadal odwoływać się do obiektu, który właśnie zniknął. <code>deleteLater()</code> odkłada zniszczenie do momentu, gdy pętla zdarzeń wróci do bezpiecznego punktu.",
                "A direct <code>delete this</code> inside a slot is dangerous: after the function returns, Qt may still reference the object that just vanished. <code>deleteLater()</code> postpones destruction until the event loop reaches a safe point."
              )),
              code("C++", b("bezpieczne zakończenie obiektu", "safe object termination"), `connect(button, &QPushButton::clicked, window, [window] {
    window->setEnabled(false);
    window->deleteLater(); // zniszczenie po powrocie do pętli zdarzeń
});`),
              list(
                b("<strong>Obiekt na stosie</strong> — życie ograniczone do zakresu; nie ustawiaj go jako dziecka obiektu o dłuższym życiu.",
                  "<strong>A stack object</strong> — lifetime limited to the scope; do not make it a child of a longer-lived object."),
                b("<strong>Obiekt na stercie z rodzicem</strong> — najczęstszy wzorzec w drzewie interfejsu.",
                  "<strong>A heap object with a parent</strong> — the most common pattern in the UI tree."),
                b("<strong>Inteligentny wskaźnik</strong> — dobra opcja dla obiektów spoza drzewa QObject; nie łącz z rodzicem bez jasnej zasady.",
                  "<strong>A smart pointer</strong> — a good option for objects outside the QObject tree; do not combine it with a parent without a clear rule."),
                b("<strong>QPointer</strong> — wskaźnik, który sam zeruje się po zniszczeniu obiektu QObject.",
                  "<strong>QPointer</strong> — a pointer that zeroes itself once the QObject is destroyed.")
              ),
              h(b("QPointer zamiast wiszącego wskaźnika", "QPointer instead of a dangling pointer")),
              p(b(
                "Gdy przechowujesz referencję do obiektu, który może zostać zniszczony przez kogoś innego, użyj <code>QPointer</code>. To lekki wrapper sprawdzający, czy obiekt nadal istnieje. Nie przedłuża życia obiektu — tylko pozwala bezpiecznie zapytać, czy jeszcze jest.",
                "When you hold a reference to an object that may be destroyed by someone else, use <code>QPointer</code>. It is a lightweight wrapper that checks whether the object still exists. It does not extend the object's lifetime — it only lets you safely ask whether it is still there."
              )),
              code("C++", b("strażnik cyklu życia", "lifetime guard"), `QPointer<QLabel> statusLabel = new QLabel("Status", window);

// ... później, po potencjalnym zniszczeniu okna
if (statusLabel) {
    statusLabel->setText("Aktualny");
} else {
    // obiekt już nie istnieje, nie ma wiszącego wskaźnika
}`),
              note(b("QObject nie jest kopiowalny", "QObject is not copyable"), b(
                "Klasa QObject ma wyłączony konstruktor kopiujący i operator przypisania. Wynika to z tożsamości obiektu, sygnałów i hierarchii. Jeśli potrzebujesz wartości, użyj zwykłej struktury lub klasy danych i przekazuj ją przez referencję lub wskaźnik.",
                "The QObject class has its copy constructor and assignment operator disabled. This follows from object identity, signals and hierarchy. If you need a value, use a plain struct or data class and pass it by reference or pointer."
              )),
              tip(b("Zasada jednego właściciela", "The single-owner rule"), b(
                "Dla każdego obiektu ustal dokładnie jednego właściciela: rodzica QObject, inteligentny wskaźnik albo stos. Gdy własność jest niejasna, pojawiają się podwójne zwolnienia i wycieki.",
                "For every object, establish exactly one owner: a QObject parent, a smart pointer or the stack. When ownership is unclear, double frees and leaks appear."
              )),
              warn(b(
                "Usuwanie obiektu z jego własnego sygnału może zakończyć się crashem, jeśli połączenie jest bezpośrednie i Qt wróci do zniszczonego obiektu. Używaj deleteLater i nie wywołuj metod na obiekcie po zaplanowaniu jego zniszczenia.",
                "Deleting an object from its own signal can crash if the connection is direct and Qt returns to the destroyed object. Use deleteLater and do not call methods on an object after scheduling its destruction."
              )),
              exercise(b("Audyt własności", "Ownership audit"), b(
                "Weź dowolny projekt Qt z przykładów. Wypisz drzewo obiektów okna głównego i zaznacz, kto jest właścicielem każdego elementu. Znajdź miejsce, w którym można zastąpić surowy wskaźnik przez QPointer, i uzasadnij decyzję.",
                "Take any Qt project from the examples. List the main window's object tree and mark who owns each element. Find a place where a raw pointer can be replaced with QPointer and justify the decision."
              ),
                b("Drzewo ma jednego korzenia", "The tree has a single root"),
                b("Każdy obiekt ma jednego właściciela", "Every object has one owner"),
                b("Umiesz wyjaśnić różnicę między delete i deleteLater", "You can explain the difference between delete and deleteLater")
              )
            ]),
          l("v1-04", b("Zdarzenia, timery i pętla zdarzeń", "Events, timers and the event loop"), 60, 60,
            b("Jak zdarzenie trafia do obiektu, kiedy użyć event filter i dlaczego processEvents bywa pułapką.", "How an event reaches an object, when to use an event filter and why processEvents can be a trap."), [
              lead(b(
                "Sygnały są wygodną warstwą nad zdarzeniami. Pod spodem Qt odbiera zdarzenia systemowe, zamienia je na obiekty QEvent i dostarcza do właściwych obiektów. Zrozumienie tej drogi pozwala świadomie reagować na wejście, czas i zmiany stanu.",
                "Signals are a convenient layer on top of events. Underneath, Qt receives system events, turns them into QEvent objects and delivers them to the right objects. Understanding that path lets you respond deliberately to input, time and state changes."
              )),
              p(b(
                "Zdarzenie to dyskretny fakt: kliknięcie, naciśnięcie klawisza, wejście kursora, zmiana rozmiaru, upływ timera, odpowiedź sieciowa. Każde zdarzenie ma typ i często dodatkowe dane. QApplication odbiera je z platformy, a następnie przekazuje do obiektu, który jest celem.",
                "An event is a discrete fact: a click, a key press, cursor entry, a resize, a timer tick, a network response. Every event has a type and often additional data. QApplication receives it from the platform and passes it to the target object."
              )),
              h(b("Droga zdarzenia", "The path of an event")),
              steps(
                b("Platforma systemowa dostarcza komunikat do integracji Qt z systemem okien.", "The system platform delivers the message to Qt's window-system integration."),
                b("QApplication zamienia go na obiekt QEvent i wywołuje notify().", "QApplication turns it into a QEvent object and calls notify()."),
                b("Filtry zdarzeń zainstalowane na obiekcie mają szansę przechwycić zdarzenie.", "Event filters installed on the object get a chance to intercept the event."),
                b("Obiekt docelowy otrzymuje event() i deleguje do konkretnej metody, np. mousePressEvent().", "The target object receives event() and delegates to a specific method, e.g. mousePressEvent()."),
                b("Jeśli zdarzenie nie zostanie zaakceptowane, może trafić do rodzica lub zostać zignorowane.", "If the event is not accepted, it may go up to the parent or be ignored.")
              ),
              code("C++", b("event filter i timer", "event filter and timer"), `class ActivityFilter : public QObject {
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
              p(b(
                "Filtr zdarzeń jest przydatny, gdy chcesz obserwować lub przechwycić zachowanie istniejącego obiektu bez dziedziczenia po nim. Zwrócenie <code>true</code> oznacza „obsłużyłem, nie przekazuj dalej”, a <code>false</code> — „nie przeszkadzam”. Zbyt agresywne filtry potrafią zablokować standardowe zachowania widgetów.",
                "An event filter is useful when you want to observe or intercept the behaviour of an existing object without subclassing it. Returning <code>true</code> means “handled, do not pass on”, and <code>false</code> means “I am not interfering”. Overly aggressive filters can block standard widget behaviour."
              )),
              h(b("Timery i czas", "Timers and time")),
              list(
                b("<strong>QTimer</strong> — powtarzalne lub jednorazowe zdarzenia czasowe w pętli zdarzeń.",
                  "<strong>QTimer</strong> — repeating or one-shot timer events in the event loop."),
                b("<strong>QTimer::singleShot</strong> — wygodne opóźnienie jednej akcji z kontekstem właściciela.",
                  "<strong>QTimer::singleShot</strong> — a convenient way to delay one action with an owner context."),
                b("<strong>QElapsedTimer</strong> — pomiar rzeczywistego czasu między punktami, niezależny od pętli.",
                  "<strong>QElapsedTimer</strong> — wall-clock measurement between points, independent of the loop."),
                b("<strong>QDeadlineTimer</strong> — reprezentacja terminu, przydatna w API i kolejkach zadań.",
                  "<strong>QDeadlineTimer</strong> — a deadline representation, useful in APIs and task queues.")
              ),
              code("C++", b("timer z kontekstem", "timer with a context"), `auto *timer = new QTimer(window);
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
              note(b("Dokładność timerów", "Timer accuracy"), b(
                "Qt nie gwarantuje, że timer wywoła się dokładnie co do milisekundy. System może opóźnić zdarzenie, jeśli pętla jest zajęta. Do pomiaru czasu używaj QElapsedTimer, a nie liczby wywołań timera.",
                "Qt does not guarantee that a timer fires to the exact millisecond. The system may delay the event if the loop is busy. Measure time with QElapsedTimer, not with the number of timer callbacks."
              )),
              tip(b("Preferuj sygnały i timery", "Prefer signals and timers"), b(
                "Ręczne wywoływanie processEvents w środku algorytmu to prawie zawsze zły pomysł: pozwala pętli zdarzeń wejść w stan, którego nie kontrolujesz. Podziel pracę na mniejsze kroki i wracaj do pętli naturalnie.",
                "Calling processEvents manually in the middle of an algorithm is almost always a bad idea: it lets the event loop enter a state you do not control. Split the work into smaller steps and return to the loop naturally."
              )),
              warn(b(
                "QCoreApplication::processEvents() może spowodować ponowne wejście do tego samego slotu, zamknięcie okna w trakcie operacji albo zmianę stanu, którego właśnie używasz. Jeśli musisz go użyć, zabezpiecz stan i dokładnie uzasadnij decyzję.",
                "QCoreApplication::processEvents() can re-enter the same slot, close the window mid-operation or change the state you are currently using. If you must use it, guard the state and justify the decision carefully."
              )),
              exercise(b("Licznik aktywności", "Activity counter"), b(
                "Dodaj do aplikacji filtr zdarzeń, który zlicza kliknięcia i naciśnięcia klawiszy, oraz timer, który co sekundę aktualizuje etykietę. Zadbaj, aby zamknięcie okna zatrzymało timer i usunęło filtr bez błędów.",
                "Add an event filter that counts clicks and key presses to the application, plus a timer that updates a label every second. Make sure closing the window stops the timer and removes the filter without errors."
              ),
                b("Filtr nie blokuje standardowych zdarzeń", "The filter does not block standard events"),
                b("Timer zatrzymuje się przy zamknięciu", "The timer stops on close"),
                b("Licznik nie powoduje wycieku pamięci", "The counter does not leak memory")
              )
            ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: fundamenty", "Knowledge check: foundations"),
      questions: [
        {
          q: b("Co robi QApplication::exec()?", "What does QApplication::exec() do?"),
          options: [
            b("Rysuje okno główne", "Draws the main window"),
            b("Uruchamia pętlę zdarzeń i zwraca kod zakończenia po jej zakończeniu", "Starts the event loop and returns the exit code after it finishes"),
            b("Kompiluje projekt", "Compiles the project"),
            b("Rejestruje wszystkie klasy w MOC", "Registers all classes with MOC")
          ],
          answer: 1,
          explain: b("exec() uruchamia pętlę zdarzeń. Aplikacja pozostaje w niej do zamknięcia, a zwrócona wartość trafia do funkcji main.", "exec() starts the event loop. The application stays in it until closed, and the returned value goes back to the main function.")
        },
        {
          q: b("Kto odpowiada za zniszczenie obiektu QObject utworzonego z rodzicem?", "Who is responsible for destroying a QObject created with a parent?"),
          options: [
            b("Programista przez delete", "The programmer via delete"),
            b("Garbage collector", "The garbage collector"),
            b("Rodzic w drzewie własności", "The parent in the ownership tree"),
            b("System operacyjny", "The operating system")
          ],
          answer: 2,
          explain: b("QObject tworzy hierarchię własności. Zniszczenie rodzica powoduje bezpieczne zniszczenie dzieci.", "QObject builds an ownership hierarchy. Destroying the parent safely destroys its children.")
        },
        {
          q: b("Dlaczego wewnątrz slotu lepiej użyć deleteLater() niż delete this?", "Why is deleteLater() better than delete this inside a slot?"),
          options: [
            b("deleteLater jest szybsze", "deleteLater is faster"),
            b("Odkłada zniszczenie do bezpiecznego punktu pętli zdarzeń", "It postpones destruction to a safe point in the event loop"),
            b("delete this nie kompiluje się w Qt", "delete this does not compile in Qt"),
            b("deleteLater czyści pamięć podręczną", "deleteLater clears the cache")
          ],
          answer: 1,
          explain: b("Po powrocie ze slotu Qt może jeszcze korzystać z obiektu. deleteLater odkłada zniszczenie do momentu, w którym pętla zdarzeń jest bezpieczna.", "After the slot returns, Qt may still be using the object. deleteLater postpones destruction until the event loop is at a safe point.")
        },
        {
          q: b("Czym jest kit w Qt Creator?", "What is a kit in Qt Creator?"),
          options: [
            b("Motyw kolorystyczny edytora", "A colour theme for the editor"),
            b("Zestaw kompilatora, wersji Qt i generatora do budowania", "A set of compiler, Qt version and build generator"),
            b("Plugin do formatowania kodu", "A code formatting plugin"),
            b("Katalog z zasobami aplikacji", "A directory with application resources")
          ],
          answer: 1,
          explain: b("Kit łączy kompilator, biblioteki Qt i system budowania. Kit decyduje o tym, z czym i jak budowany jest projekt.", "A kit combines the compiler, Qt libraries and build system. The kit decides what the project is built with and how.")
        }
      ]
    }
  });
})();
