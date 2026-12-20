/* SIGNAL — kurs 05: QML i Qt Quick / QML and Qt Quick */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "qml",
    title: b("QML i Qt Quick", "QML and Qt Quick"),
    subtitle: b("Deklaratywny interfejs, bindingi i połączenie logiki C++ z animowaną sceną.", "A declarative interface, bindings and connecting C++ logic to an animated scene."),
    level: "Średni",
    hours: 4,
    palette: ["#0284c7", "#0e9f6e"],
    motif: "qml",
    icon: "layers",
    description: b("QML od pierwszego okna po własne typy C++. Bindingi, stany, animacje, komponenty, ListView oraz integracja z QObject i Qt Quick. Kurs uczy myśleć deklaratywnie i rozumieć koszt, jaki niosą zależności.", "QML from your first window to custom C++ types. Bindings, states, animations, components, ListView, plus integration with QObject and Qt Quick. The course teaches you to think declaratively and understand the cost that dependencies carry."),
    outcomes: [
      b("Budujesz interfejs QML z komponentów i anchors.", "You build a QML interface from components and anchors."),
      b("Rozumiesz bindingi, ich zależności i moment przeliczania.", "You understand bindings, their dependencies and when they are recalculated."),
      b("Łączysz model C++ z widokiem QML przez właściwości i sygnały.", "You connect a C++ model to a QML view through properties and signals.")
    ],
    modules: [
      {
        title: b("Język QML", "The QML language"),
        lessons: [
          l("v5-01", b("Pierwsze okno i podstawy QML", "Your first window and QML basics"), 55, 60, b("Silnik, importy, Item, Rectangle, anchors i kompozycja.", "The engine, imports, Item, Rectangle, anchors and composition."), [
            lead(b("QML opisuje interfejs jako drzewo obiektów. Nie wykonujesz instrukcji w stylu „najpierw utwórz przycisk, potem ustaw jego pozycję”. Deklarujesz, co ma istnieć i jak ma zależeć od reszty sceny.", "QML describes the interface as a tree of objects. You do not execute statements in the style of “first create a button, then set its position”. You declare what should exist and how it should depend on the rest of the scene.")),
            p(b("Plik QML jest dokumentem. Importy określają dostępne moduły i wersje, a element główny jest korzeniem drzewa. Każdy element ma właściwości, które można ustawiać statycznie albo wiązać z innymi wartościami. Silnik QML tworzy obiekty, śledzi zależności i przelicza bindingi, gdy zmienia się ich wejście.", "A QML file is a document. Imports specify the available modules and versions, and the root element is the root of the tree. Every element has properties that can be set statically or bound to other values. The QML engine creates objects, tracks dependencies and recalculates bindings when their input changes.")),
            code("QML", b("ApplicationWindow z panelem", "ApplicationWindow with a panel"), `import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    id: okno
    width: 900
    height: 600
    visible: true
    title: "Pierwsza aplikacja QML"

    Rectangle {
        anchors.fill: parent
        color: "#f5f8f6"

        ColumnLayout {
            anchors.fill: parent
            anchors.margins: 24
            spacing: 12

            Text {
                text: "Projekty"
                font.pixelSize: 26
                font.bold: true
                color: "#0b3d2c"
            }

            ListView {
                id: lista
                Layout.fillWidth: true
                Layout.fillHeight: true
                clip: true
                model: ["Projekt A", "Projekt B", "Projekt C"]
                delegate: Rectangle {
                    width: lista.width
                    height: 56
                    radius: 8
                    color: "#ffffff"

                    Text {
                        anchors.verticalCenter: parent.verticalCenter
                        anchors.left: parent.left
                        anchors.leftMargin: 16
                        text: modelData
                        color: "#141a2e"
                    }
                }
            }
        }
    }
}`),
            h(b("Anchors zamiast współrzędnych", "Anchors instead of coordinates")),
            p(b("<code>anchors</code> opisuje relacje między elementami: przyklejenie do rodzica, wyrównanie do środka, wypełnienie dostępnego obszaru. To odpowiednik layoutów w świecie QML. Do rozmieszczania wielu elementów w rzędzie lub kolumnie używaj RowLayout, ColumnLayout lub GridLayout — są bardziej przewidywalne przy zmiennych rozmiarach.", "<code>anchors</code> describes relationships between elements: sticking to a parent, aligning to the centre, filling the available area. It is the QML counterpart of layouts. To arrange many elements in a row or column, use RowLayout, ColumnLayout or GridLayout — they are more predictable with variable sizes.")),
            list(
              b("<strong>Item</strong> — bazowy element bez wyglądu; służy do grupowania i pozycjonowania.", "<strong>Item</strong> — the base element with no appearance; used for grouping and positioning."),
              b("<strong>Rectangle</strong> — prostokąt z kolorem, obramowaniem i promieniem.", "<strong>Rectangle</strong> — a rectangle with a colour, border and corner radius."),
              b("<strong>Text</strong> — tekst z fontem, zawijaniem i wyrównaniem.", "<strong>Text</strong> — text with a font, wrapping and alignment."),
              b("<strong>Controls</strong> — gotowe przyciski, pola, suwaki i okna.", "<strong>Controls</strong> — ready-made buttons, fields, sliders and windows."),
              b("<strong>Layouts</strong> — rozmieszczanie zależne od rozmiaru treści.", "<strong>Layouts</strong> — arrangement that depends on content size.")
            ),
            note(b("Importy w Qt 6", "Imports in Qt 6"), b("W Qt 6 wersje importów są opcjonalne i często pomijane. Zapis import QtQuick bez numeru wersji jest preferowany, ponieważ ułatwia migracje. W starszych projektach zobaczysz import QtQuick 2.15 — to nadal poprawny kod.", "In Qt 6 import versions are optional and often omitted. Writing import QtQuick without a version number is preferred because it makes migrations easier. In older projects you will see import QtQuick 2.15 — that is still valid code.")),
            tip(b("Nazywaj elementy", "Name your elements"), b("Nadawaj id elementom, które są przywoływane w bindingach lub sygnałach. Zbyt wiele id prowadzi do splątanej sceny; wtedy warto wydzielić komponent z jasnym API.", "Give ids to elements that are referenced in bindings or signals. Too many ids lead to a tangled scene; in that case it is worth extracting a component with a clear API.")),
            warn(b("Nie łącz anchors z Layout bez zrozumienia konsekwencji. Element będący dzieckiem Layout powinien używać Layout.*, a nie anchors.fill. Mieszanie potrafi zablokować układ lub zduplikować rozmiary.", "Do not mix anchors with Layout without understanding the consequences. An element that is a child of a Layout should use Layout.*, not anchors.fill. Mixing the two can stall the layout or duplicate sizes.")),
            exercise(b("Scena od zera", "A scene from scratch"), b("Utwórz ApplicationWindow z nagłówkiem, listą i paskiem akcji. Użyj ColumnLayout i ListView. Sprawdź zachowanie po zmianie rozmiaru okna oraz przy długich tekstach.", "Create an ApplicationWindow with a header, a list and an action bar. Use ColumnLayout and ListView. Check the behaviour after resizing the window and with long texts."), b("Brak stałych width/height dla całej sceny", "No fixed width/height for the whole scene"), b("Lista wypełnia dostępną przestrzeń", "The list fills the available space"), b("Nagłówek nie nachodzi na treść", "The header does not overlap the content"))
          ]),
          l("v5-02", b("Bindingi, stany i animacje", "Bindings, states and animations"), 60, 60, b("Jak QML utrzymuje spójność i kiedy binding przestaje być bindingiem.", "How QML keeps things consistent and when a binding stops being a binding."), [
            lead(b("Binding to zależność, nie jednorazowe przypisanie. Gdy zmienia się źródło, QML przelicza wynik i aktualizuje właściwość. Ten mechanizm jest sercem deklaratywnego interfejsu — i źródłem większości problemów wydajnościowych.", "A binding is a dependency, not a one-off assignment. When the source changes, QML recalculates the result and updates the property. This mechanism is the heart of a declarative interface — and the source of most performance problems.")),
            p(b("Zapis <code>width: parent.width / 2</code> tworzy binding. Zapis <code>width: 100</code> ustawia wartość statyczną. Jeśli w kodzie JavaScript przypiszesz <code>element.width = 100</code>, binding zostanie zerwany — od tego momentu właściwość nie będzie już reagować na zmiany rodzica.", "The statement <code>width: parent.width / 2</code> creates a binding. The statement <code>width: 100</code> sets a static value. If you assign <code>element.width = 100</code> in JavaScript code, the binding is broken — from that moment the property no longer reacts to changes in the parent.")),
            code("QML", b("binding, stan i animacja", "binding, state and animation"), `Rectangle {
    id: karta
    width: 320
    height: 180
    radius: 16
    color: aktywna ? "#0e9f6e" : "#ffffff"
    border.color: "#0e9f6e"
    border.width: 1

    property bool aktywna: false

    states: State {
        name: "aktywny"
        when: karta.aktywna
        PropertyChanges {
            target: karta
            scale: 1.04
        }
    }

    transitions: Transition {
        NumberAnimation {
            properties: "scale"
            duration: 180
            easing.type: Easing.OutCubic
        }
    }

    MouseArea {
        anchors.fill: parent
        onClicked: karta.aktywna = !karta.aktywna
    }
}`),
            h(b("Bindingi zależne od wielu źródeł", "Bindings that depend on many sources")),
            p(b("Silnik QML śledzi, które właściwości zostały odczytane podczas obliczania bindinga. Jeśli zależą od modelu, rozmiaru, motywu i języka, to wszystkie te zależności są zapamiętane. Zmiana którejkolwiek uruchamia przeliczenie. To wygodne, ale każdy dodatkowy binding zwiększa koszt i ryzyko cyklu.", "The QML engine tracks which properties were read while evaluating a binding. If it depends on the model, size, theme and language, all of those dependencies are remembered. A change to any of them triggers a recalculation. This is convenient, but every additional binding increases the cost and the risk of a cycle.")),
            list(
              b("<strong>Binding</strong> — deklaratywna zależność, automatycznie się aktualizuje.", "<strong>Binding</strong> — a declarative dependency that updates automatically."),
              b("<strong>Przypisanie</strong> — pojedyncza wartość; może zniszczyć binding.", "<strong>Assignment</strong> — a single value; it can destroy a binding."),
              b("<strong>Connections</strong> — reakcja na sygnał obiektu bez dziedziczenia.", "<strong>Connections</strong> — reacting to an object's signal without inheritance."),
              b("<strong>Behavior</strong> — animacja reakcji na zmianę konkretnej właściwości.", "<strong>Behavior</strong> — an animation of the reaction to a change of a specific property."),
              b("<strong>State / Transition</strong> — nazwane warianty wyglądu i przejścia między nimi.", "<strong>State / Transition</strong> — named appearance variants and transitions between them.")
            ),
            h(b("Kiedy użyć JavaScript", "When to use JavaScript")),
            p(b("Funkcje JavaScript w QML są przydatne do krótkich obliczeń i formatowania. Nie umieszczaj tam logiki biznesowej ani operacji sieciowych. QML jest warstwą prezentacji; cięższa logika należy do C++, modelu albo usługi. W przeciwnym razie scena staje się trudna do przetestowania i profilowania.", "JavaScript functions in QML are useful for short calculations and formatting. Do not put business logic or network operations there. QML is the presentation layer; heavier logic belongs in C++, a model or a service. Otherwise the scene becomes hard to test and profile.")),
            note(b("Bindingi dwukierunkowe", "Two-way bindings"), b("W formularzach Binding z właściwością value pozwala na dwukierunkową synchronizację. Używaj jej świadomie i unikaj łączenia wielu takich bindingów w cykl, bo QML zgłosi „binding loop” i przestanie aktualizować wartość.", "In forms, Binding with the value property allows two-way synchronisation. Use it deliberately and avoid linking many such bindings into a cycle, because QML will report a “binding loop” and stop updating the value.")),
            tip(b("Zerwij binding celowo", "Break a binding on purpose"), b("Jeśli użytkownik ręcznie przesunie element, który wcześniej był pozycjonowany bindingiem, przypisz nową pozycję i licz się z utratą zależności. Czasem lepiej przełączyć stan i sterować pozycją z jednego miejsca.", "If the user manually drags an element that was previously positioned by a binding, you assign a new position and accept the loss of the dependency. Sometimes it is better to switch a state and control the position from one place.")),
            warn(b("Binding, który czyta i zapisuje tę samą właściwość, tworzy pętlę. Typowy objaw to ostrzeżenie QML Binding loop detected i zawieszone aktualizacje. Rozdziel źródło prawdy od prezentacji.", "A binding that reads and writes the same property creates a loop. The typical symptom is the QML warning Binding loop detected and stalled updates. Separate the source of truth from the presentation.")),
            exercise(b("Karta z trzema stanami", "A card with three states"), b("Zbuduj komponent karty z trzema stanami: domyślny, aktywny i wyłączony. Przejścia animuj przez Transition, a kolor i skalę zmieniaj przez PropertyChanges. Dodaj klawiaturę jako alternatywę dla myszy.", "Build a card component with three states: default, active and disabled. Animate transitions with Transition, and change colour and scale with PropertyChanges. Add keyboard support as an alternative to the mouse."), b("Stany są nazwane i czytelne", "The states are named and readable"), b("Animacja nie zmienia logiki stanu", "The animation does not change the state logic"), b("Brak ostrzeżeń o pętli bindingów", "No binding loop warnings"))
          ])
        ]
      },
      {
        title: b("Komponenty i integracja", "Components and integration"),
        lessons: [
          l("v5-03", b("Komponenty, modele i ListView", "Components, models and ListView"), 55, 60, b("Wielokrotne użycie, wymagane właściwości, delegaci i wydajne listy.", "Reuse, required properties, delegates and efficient lists."), [
            lead(b("Dobry interfejs QML składa się z małych komponentów o jasnym API. Komponent ukrywa szczegóły wyglądu i wystawia właściwości oraz sygnały, których potrzebuje reszta sceny.", "A good QML interface is made of small components with a clear API. A component hides appearance details and exposes the properties and signals the rest of the scene needs.")),
            p(b("Komponent tworzysz w osobnym pliku QML albo przez inline Component. Nazwa pliku zaczynająca się wielką literą staje się typem dostępnym w katalogu. Właściwości można oznaczyć jako <code>required</code>, co wymusza ich ustawienie przy tworzeniu instancji i zapobiega cichym błędom.", "You create a component in a separate QML file or through an inline Component. A file name starting with a capital letter becomes a type available in the directory. Properties can be marked as <code>required</code>, which forces them to be set when an instance is created and prevents silent errors.")),
            code("QML", b("komponent karty projektu", "project card component"), `// ProjectCard.qml
import QtQuick
import QtQuick.Layouts

Rectangle {
    id: karta
    required property string tytul
    required property string opis
    signal otworz()

    implicitWidth: 280
    implicitHeight: 150
    radius: 16
    color: "#ffffff"
    border.color: "#d7e8dd"

    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 18
        spacing: 8

        Text {
            text: karta.tytul
            font.pixelSize: 18
            font.bold: true
            color: "#0b3d2c"
        }
        Text {
            text: karta.opis
            wrapMode: Text.WordWrap
            Layout.fillWidth: true
            color: "#59617c"
        }
    }

    MouseArea {
        anchors.fill: parent
        onClicked: karta.otworz()
    }
}`),
            p(b("Użycie komponentu jest deklaratywne: <code>ProjectCard { tytul: \"...\"; opis: \"...\"; onOtworz: ... }</code>. Sygnał <code>otworz</code> staje się handlerem <code>onOtworz</code>. Dzięki temu rodzic nie musi znać wnętrza karty, a karta nie musi wiedzieć, co dzieje się po kliknięciu.", "Using the component is declarative: <code>ProjectCard { tytul: \"...\"; opis: \"...\"; onOtworz: ... }</code>. The <code>otworz</code> signal becomes the <code>onOtworz</code> handler. This way the parent does not need to know the card's internals, and the card does not need to know what happens after a click.")),
            h(b("ListView i delegaci", "ListView and delegates")),
            p(b("ListView wirtualizuje elementy: tworzy delegatów tylko dla widocznego obszaru i kilku buforowanych wierszy. To dlatego może pokazać tysiące rekordów bez tworzenia tysiąca obiektów QML. Warunkiem jest sensowna wysokość delegata i unikanie ciężkich efektów.", "ListView virtualises items: it creates delegates only for the visible area and a few buffered rows. That is why it can show thousands of records without creating a thousand QML objects. The condition is a sensible delegate height and avoiding heavy effects.")),
            code("QML", b("lista z modelem C++", "list with a C++ model"), `ListView {
    anchors.fill: parent
    model: projektModel
    spacing: 10
    clip: true

    delegate: ProjectCard {
        width: ListView.view.width
        tytul: model.tytul
        opis: model.opis

        onOtworz: projektModel.otworz(index)
    }
}`),
            list(
              b("Ustawiaj <code>width</code> delegata względem widoku, nie względem ekranu.", "Set the delegate's <code>width</code> relative to the view, not to the screen."),
              b("Używaj <code>model.rola</code> dla modeli C++ i <code>modelData</code> dla list prostych.", "Use <code>model.rola</code> for C++ models and <code>modelData</code> for simple lists."),
              b("Włącz <code>clip</code> na liście, żeby elementy nie wychodziły poza obszar.", "Enable <code>clip</code> on the list so items do not overflow its area."),
              b("Dla stałych wysokości ustaw <code>cacheBuffer</code> świadomie; domyślne wartości zwykle wystarczają.", "For fixed heights, set <code>cacheBuffer</code> deliberately; the default values are usually enough.")
            ),
            note(b("Model a widok", "Model vs. view"), b("QML nie wymaga QAbstractItemModel. Wystarczy obiekt z listą, liczbą elementów lub API modelu. Jednak modele Qt Model/View dają gotowe role, sygnały zmian i współpracę z proxy — to najlepszy wybór dla większych zbiorów.", "QML does not require QAbstractItemModel. An object with a list, a count or a model API is enough. However, Qt Model/View models provide ready-made roles, change signals and proxy support — they are the best choice for larger data sets.")),
            tip(b("Trzymaj delegata lekkim", "Keep delegates lightweight"), b("Delegat jest tworzony i niszczony przy przewijaniu. Unikaj w nim ciężkich cieni, zagnieżdżonych ładowań obrazów i skomplikowanych bindingów. Jeśli element ma być naprawdę złożony, rozważ Loader lub komponent z jawnym stanem.", "A delegate is created and destroyed while scrolling. Avoid heavy shadows, nested image loads and complex bindings inside it. If an item really has to be complex, consider a Loader or a component with explicit state.")),
            warn(b("Nie przypisuj do delegata właściwości o nazwie kolidującej z właściwościami modelu. QML może zgłosić błąd lub w nieoczekiwany sposób przesłonić rolę. Używaj nazw ról z modelu i prefiksu model., gdy to konieczne.", "Do not assign a property to a delegate whose name conflicts with model properties. QML may report an error or shadow the role in an unexpected way. Use the role names from the model and the model. prefix when necessary.")),
            exercise(b("Lista projektów", "A project list"), b("Zbuduj ProjectCard jako osobny plik QML z wymaganymi właściwościami i sygnałem. Wyświetl listę z modelu C++ lub listy obiektów. Sprawdź, że kliknięcie karty wywołuje akcję w rodzicu, a przewijanie nie tworzy wszystkich elementów naraz.", "Build ProjectCard as a separate QML file with required properties and a signal. Display a list from a C++ model or a list of objects. Verify that clicking a card triggers an action in the parent and that scrolling does not create all items at once."), b("Komponent ma wymagane właściwości", "The component has required properties"), b("Lista poprawnie mapuje role", "The list maps roles correctly"), b("Delegat nie zawiera logiki biznesowej", "The delegate contains no business logic"))
          ]),
          l("v5-04", b("QML i C++: jedno API", "QML and C++: one API"), 65, 60, b("Rejestracja typów, właściwości, metody i własność obiektów po obu stronach.", "Type registration, properties, methods and object ownership on both sides."), [
            lead(b("QML jest świetny do prezentacji, ale logika należy do C++. Integracja polega na wystawieniu dobrze zaprojektowanego API: właściwości, sygnałów i metod, które QML może wywołać bez znajomości implementacji.", "QML is great for presentation, but logic belongs in C++. Integration means exposing a well-designed API: properties, signals and methods that QML can call without knowing the implementation.")),
            p(b("W Qt 6 typy C++ rejestruje się deklaratywnie przez makra <code>QML_ELEMENT</code> i moduł QML w CMake. Silnik zna wtedy typ pod nazwą klasy i może tworzyć jego instancje w QML. Alternatywą jest rejestracja w czasie działania, ale deklaratywne podejście jest czytelniejsze i lepiej wspierane przez narzędzia.", "In Qt 6, C++ types are registered declaratively through the <code>QML_ELEMENT</code> macros and a QML module in CMake. The engine then knows the type by its class name and can create instances of it in QML. An alternative is runtime registration, but the declarative approach is clearer and better supported by tooling.")),
            code("C++", b("typ C++ widoczny w QML", "C++ type exposed in QML"), `class ProjectModel : public QAbstractListModel {
    Q_OBJECT
    QML_ELEMENT

public:
    enum Role {
        TytulRole = Qt::UserRole + 1,
        OpisRole
    };

    int rowCount(const QModelIndex &parent = {}) const override
    {
        return parent.isValid() ? 0 : m_projekty.size();
    }

    QVariant data(const QModelIndex &index, int role) const override
    {
        if (!index.isValid() || index.row() >= m_projekty.size()) return {};
        const auto &p = m_projekty.at(index.row());
        switch (role) {
        case TytulRole: return p.tytul;
        case OpisRole: return p.opis;
        default: return {};
        }
    }

    QHash<int, QByteArray> roleNames() const override
    {
        return { { TytulRole, "tytul" }, { OpisRole, "opis" } };
    }

    Q_INVOKABLE void otworz(int wiersz)
    {
        if (wiersz < 0 || wiersz >= m_projekty.size()) return;
        emit projektOtwarty(m_projekty.at(wiersz).sciezka);
    }

signals:
    void projektOtwarty(const QString &sciezka);

private:
    QVector<Projekt> m_projekty;
};`),
            h(b("CMake dla modułu QML", "CMake for the QML module")),
            p(b("Aby QML_ELEMENT zadziałało, target musi być częścią modułu QML zarejestrowanego w CMake. Dla aplikacji najprościej użyć <code>qt_add_qml_module</code> i wskazać pliki QML oraz źródła C++.", "For QML_ELEMENT to work, the target must be part of a QML module registered in CMake. For an application, the simplest approach is to use <code>qt_add_qml_module</code> and list the QML files and C++ sources.")),
            code("CMake", b("moduł QML", "QML module"), `qt_add_qml_module(app
    URI MojaAplikacja
    VERSION 1.0
    QML_FILES
        Main.qml
        ProjectCard.qml
    SOURCES
        projectmodel.cpp
        projectmodel.h
)

target_link_libraries(app PRIVATE Qt6::Quick Qt6::Qml)`),
            h(b("Właściwości i metody", "Properties and methods")),
            list(
              b("<strong>Q_PROPERTY</strong> — wartość widoczna w QML; z NOTIFY aktualizuje bindingi.", "<strong>Q_PROPERTY</strong> — a value visible in QML; with NOTIFY it updates bindings."),
              b("<strong>Q_INVOKABLE</strong> — metoda, którą można wywołać z QML.", "<strong>Q_INVOKABLE</strong> — a method that can be called from QML."),
              b("<strong>signals</strong> — zdarzenia; w QML stają się handlerami onNazwa.", "<strong>signals</strong> — events; in QML they become onNazwa handlers."),
              b("<strong>QML_SINGLETON</strong> — jeden współdzielony obiekt usługi.", "<strong>QML_SINGLETON</strong> — a single shared service object."),
              b("<strong>QML_ELEMENT</strong> — rejestracja typu jako elementu QML.", "<strong>QML_ELEMENT</strong> — registers a type as a QML element.")
            ),
            note(b("Własność obiektów", "Object ownership"), b("Obiekty utworzone w QML i przekazane do C++ mają własność po stronie QML, chyba że jawnie ustawisz CppOwnership. Złe założenia o czasie życia prowadzą do podwójnego zwolnienia lub wskaźników do usuniętych obiektów.", "Objects created in QML and passed to C++ are owned by QML unless you explicitly set CppOwnership. Wrong assumptions about lifetime lead to double frees or pointers to deleted objects.")),
            tip(b("Projektuj API pod QML", "Design the API for QML"), b("QML lubi proste właściwości, sygnały i metody bez przeładowań. Jeśli metoda C++ wymaga skomplikowanego kontekstu, opakuj ją w model lub usługę o wąskim interfejsie.", "QML likes simple properties, signals and methods without overloads. If a C++ method requires a complex context, wrap it in a model or a service with a narrow interface.")),
            warn(b("Nie wystawiaj do QML surowych wskaźników bez jasnej umowy własności. QML nie zna Twoich inteligentnych wskaźników i może zniszczyć obiekt w nieoczekiwanym momencie. Preferuj QObject z rodzicem albo wartość kopiowalną.", "Do not expose raw pointers to QML without a clear ownership contract. QML does not know your smart pointers and may destroy an object at an unexpected moment. Prefer a QObject with a parent or a copyable value.")),
            exercise(b("Model C++ w QML", "A C++ model in QML"), b("Wystaw listę projektów jako QAbstractListModel z rolami i metodą otwierania. W QML wyświetl ją przez ListView, a kliknięcie delegata wywołaj metodę modelu. Sprawdź aktualizację po dodaniu elementu z C++.", "Expose a list of projects as a QAbstractListModel with roles and an open method. In QML, display it through a ListView, and make clicking a delegate call the model method. Verify that the list updates after an item is added from C++."), b("Role są widoczne w delegacie", "Roles are visible in the delegate"), b("Metoda sprawdza zakres", "The method checks bounds"), b("Dodanie elementu aktualizuje listę", "Adding an item updates the list"))
          ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: QML i Qt Quick", "Knowledge check: QML and Qt Quick"),
      questions: [
        { q: b("Co się dzieje, gdy w JavaScript przypiszesz nową wartość do właściwości powiązanej bindingiem?", "What happens when you assign a new value in JavaScript to a property bound by a binding?"), options: [b("Binding zostaje zachowany", "The binding is preserved"), b("Binding zostaje zerwany i właściwość przestaje reagować na źródło", "The binding is broken and the property stops reacting to its source"), b("QML zgłasza błąd kompilacji", "QML reports a compilation error"), b("Wartość jest ignorowana", "The value is ignored")], answer: 1, explain: b("Przypisanie imperatywne zastępuje binding. Od tego momentu właściwość nie jest już automatycznie aktualizowana.", "An imperative assignment replaces the binding. From that moment the property is no longer updated automatically.") },
        { q: b("Dlaczego ListView jest wydajny przy dużych zbiorach?", "Why is ListView efficient with large data sets?"), options: [b("Kopiuje wszystkie dane do GPU", "It copies all data to the GPU"), b("Tworzy delegatów tylko dla widocznego obszaru i bufora", "It creates delegates only for the visible area and the buffer"), b("Używa tylko modeli C++", "It only uses C++ models"), b("Wyłącza animacje", "It disables animations")], answer: 1, explain: b("ListView wirtualizuje elementy i tworzy ograniczoną liczbę delegatów, zamiast tworzyć obiekt dla każdego rekordu.", "ListView virtualises items and creates a limited number of delegates instead of creating an object for every record.") },
        { q: b("Do czego służy QML_ELEMENT?", "What is QML_ELEMENT used for?"), options: [b("Do oznaczania pliku QML", "Marking a QML file"), b("Do rejestracji klasy C++ jako typu QML", "Registering a C++ class as a QML type"), b("Do tworzenia animacji", "Creating animations"), b("Do walidacji formularzy", "Validating forms")], answer: 1, explain: b("QML_ELEMENT sprawia, że klasa C++ jest dostępna w QML jako typ, zwykle w połączeniu z modułem QML w CMake.", "QML_ELEMENT makes a C++ class available in QML as a type, usually together with a QML module in CMake.") },
        { q: b("Który element najlepiej nadaje się do rozmieszczenia kilku kontrolek w pionie?", "Which element is best suited to arranging several controls vertically?"), options: [b("Rectangle z anchors", "Rectangle with anchors"), b("ColumnLayout", "ColumnLayout"), b("ListView", "ListView"), b("State", "State")], answer: 1, explain: b("ColumnLayout rozmieszcza dzieci w kolumnie i respektuje ich rozmiary oraz współczynniki rozciągania.", "ColumnLayout arranges children in a column and respects their sizes and stretch factors.") }
      ]
    }
  });
})();
