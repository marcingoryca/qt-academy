/* SIGNAL — kurs 05: QML i Qt Quick */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "qml",
    title: "QML i Qt Quick",
    subtitle: "Deklaratywny interfejs, bindingi i połączenie logiki C++ z animowaną sceną.",
    level: "Średni",
    hours: 4,
    palette: ["#0284c7", "#0e9f6e"],
    motif: "qml",
    icon: "layers",
    description: "QML od pierwszego okna po własne typy C++. Bindingi, stany, animacje, komponenty, ListView oraz integracja z QObject i Qt Quick. Kurs uczy myśleć deklaratywnie i rozumieć koszt, jaki niosą zależności.",
    outcomes: [
      "Budujesz interfejs QML z komponentów i anchors.",
      "Rozumiesz bindingi, ich zależności i moment przeliczania.",
      "Łączysz model C++ z widokiem QML przez właściwości i sygnały."
    ],
    modules: [
      {
        title: "Język QML",
        lessons: [
          l("v5-01", "Pierwsze okno i podstawy QML", 55, 60, "Silnik, importy, Item, Rectangle, anchors i kompozycja.", [
            lead("QML opisuje interfejs jako drzewo obiektów. Nie wykonujesz instrukcji w stylu „najpierw utwórz przycisk, potem ustaw jego pozycję”. Deklarujesz, co ma istnieć i jak ma zależeć od reszty sceny."),
            p("Plik QML jest dokumentem. Importy określają dostępne moduły i wersje, a element główny jest korzeniem drzewa. Każdy element ma właściwości, które można ustawiać statycznie albo wiązać z innymi wartościami. Silnik QML tworzy obiekty, śledzi zależności i przelicza bindingi, gdy zmienia się ich wejście."),
            code("QML", "ApplicationWindow z panelem", `import QtQuick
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
            h("Anchors zamiast współrzędnych"),
            p("<code>anchors</code> opisuje relacje między elementami: przyklejenie do rodzica, wyrównanie do środka, wypełnienie dostępnego obszaru. To odpowiednik layoutów w świecie QML. Do rozmieszczania wielu elementów w rzędzie lub kolumnie używaj RowLayout, ColumnLayout lub GridLayout — są bardziej przewidywalne przy zmiennych rozmiarach."),
            list(
              "<strong>Item</strong> — bazowy element bez wyglądu; służy do grupowania i pozycjonowania.",
              "<strong>Rectangle</strong> — prostokąt z kolorem, obramowaniem i promieniem.",
              "<strong>Text</strong> — tekst z fontem, zawijaniem i wyrównaniem.",
              "<strong>Controls</strong> — gotowe przyciski, pola, suwaki i okna.",
              "<strong>Layouts</strong> — rozmieszczanie zależne od rozmiaru treści."
            ),
            note("Importy w Qt 6", "W Qt 6 wersje importów są opcjonalne i często pomijane. Zapis import QtQuick bez numeru wersji jest preferowany, ponieważ ułatwia migracje. W starszych projektach zobaczysz import QtQuick 2.15 — to nadal poprawny kod."),
            tip("Nazywaj elementy", "Nadawaj id elementom, które są przywoływane w bindingach lub sygnałach. Zbyt wiele id prowadzi do splątanej sceny; wtedy warto wydzielić komponent z jasnym API."),
            warn("Nie łącz anchors z Layout bez zrozumienia konsekwencji. Element będący dzieckiem Layout powinien używać Layout.*, a nie anchors.fill. Mieszanie potrafi zablokować układ lub zduplikować rozmiary."),
            exercise("Scena od zera", "Utwórz ApplicationWindow z nagłówkiem, listą i paskiem akcji. Użyj ColumnLayout i ListView. Sprawdź zachowanie po zmianie rozmiaru okna oraz przy długich tekstach.", "Brak stałych width/height dla całej sceny", "Lista wypełnia dostępną przestrzeń", "Nagłówek nie nachodzi na treść")
          ]),
          l("v5-02", "Bindingi, stany i animacje", 60, 60, "Jak QML utrzymuje spójność i kiedy binding przestaje być bindingiem.", [
            lead("Binding to zależność, nie jednorazowe przypisanie. Gdy zmienia się źródło, QML przelicza wynik i aktualizuje właściwość. Ten mechanizm jest sercem deklaratywnego interfejsu — i źródłem większości problemów wydajnościowych."),
            p("Zapis <code>width: parent.width / 2</code> tworzy binding. Zapis <code>width: 100</code> ustawia wartość statyczną. Jeśli w kodzie JavaScript przypiszesz <code>element.width = 100</code>, binding zostanie zerwany — od tego momentu właściwość nie będzie już reagować na zmiany rodzica."),
            code("QML", "binding, stan i animacja", `Rectangle {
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
            h("Bindingi zależne od wielu źródeł"),
            p("Silnik QML śledzi, które właściwości zostały odczytane podczas obliczania bindinga. Jeśli zależą od modelu, rozmiaru, motywu i języka, to wszystkie te zależności są zapamiętane. Zmiana którejkolwiek uruchamia przeliczenie. To wygodne, ale każdy dodatkowy binding zwiększa koszt i ryzyko cyklu."),
            list(
              "<strong>Binding</strong> — deklaratywna zależność, automatycznie się aktualizuje.",
              "<strong>Przypisanie</strong> — pojedyncza wartość; może zniszczyć binding.",
              "<strong>Connections</strong> — reakcja na sygnał obiektu bez dziedziczenia.",
              "<strong>Behavior</strong> — animacja reakcji na zmianę konkretnej właściwości.",
              "<strong>State / Transition</strong> — nazwane warianty wyglądu i przejścia między nimi."
            ),
            h("Kiedy użyć JavaScript"),
            p("Funkcje JavaScript w QML są przydatne do krótkich obliczeń i formatowania. Nie umieszczaj tam logiki biznesowej ani operacji sieciowych. QML jest warstwą prezentacji; cięższa logika należy do C++, modelu albo usługi. W przeciwnym razie scena staje się trudna do przetestowania i profilowania."),
            note("Bindingi dwukierunkowe", "W formularzach Binding z właściwością value pozwala na dwukierunkową synchronizację. Używaj jej świadomie i unikaj łączenia wielu takich bindingów w cykl, bo QML zgłosi „binding loop” i przestanie aktualizować wartość."),
            tip("Zerwij binding celowo", "Jeśli użytkownik ręcznie przesunie element, który wcześniej był pozycjonowany bindingiem, przypisz nową pozycję i licz się z utratą zależności. Czasem lepiej przełączyć stan i sterować pozycją z jednego miejsca."),
            warn("Binding, który czyta i zapisuje tę samą właściwość, tworzy pętlę. Typowy objaw to ostrzeżenie QML Binding loop detected i zawieszone aktualizacje. Rozdziel źródło prawdy od prezentacji."),
            exercise("Karta z trzema stanami", "Zbuduj komponent karty z trzema stanami: domyślny, aktywny i wyłączony. Przejścia animuj przez Transition, a kolor i skalę zmieniaj przez PropertyChanges. Dodaj klawiaturę jako alternatywę dla myszy.", "Stany są nazwane i czytelne", "Animacja nie zmienia logiki stanu", "Brak ostrzeżeń o pętli bindingów")
          ])
        ]
      },
      {
        title: "Komponenty i integracja",
        lessons: [
          l("v5-03", "Komponenty, modele i ListView", 55, 60, "Wielokrotne użycie, wymagane właściwości, delegaci i wydajne listy.", [
            lead("Dobry interfejs QML składa się z małych komponentów o jasnym API. Komponent ukrywa szczegóły wyglądu i wystawia właściwości oraz sygnały, których potrzebuje reszta sceny."),
            p("Komponent tworzysz w osobnym pliku QML albo przez inline Component. Nazwa pliku zaczynająca się wielką literą staje się typem dostępnym w katalogu. Właściwości można oznaczyć jako <code>required</code>, co wymusza ich ustawienie przy tworzeniu instancji i zapobiega cichym błędom."),
            code("QML", "komponent karty projektu", `// ProjectCard.qml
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
            p("Użycie komponentu jest deklaratywne: <code>ProjectCard { tytul: \"...\"; opis: \"...\"; onOtworz: ... }</code>. Sygnał <code>otworz</code> staje się handlerem <code>onOtworz</code>. Dzięki temu rodzic nie musi znać wnętrza karty, a karta nie musi wiedzieć, co dzieje się po kliknięciu."),
            h("ListView i delegaci"),
            p("ListView wirtualizuje elementy: tworzy delegatów tylko dla widocznego obszaru i kilku buforowanych wierszy. To dlatego może pokazać tysiące rekordów bez tworzenia tysiąca obiektów QML. Warunkiem jest sensowna wysokość delegata i unikanie ciężkich efektów."),
            code("QML", "lista z modelem C++", `ListView {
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
              "Ustawiaj <code>width</code> delegata względem widoku, nie względem ekranu.",
              "Używaj <code>model.rola</code> dla modeli C++ i <code>modelData</code> dla list prostych.",
              "Włącz <code>clip</code> na liście, żeby elementy nie wychodziły poza obszar.",
              "Dla stałych wysokości ustaw <code>cacheBuffer</code> świadomie; domyślne wartości zwykle wystarczają."
            ),
            note("Model a widok", "QML nie wymaga QAbstractItemModel. Wystarczy obiekt z listą, liczbą elementów lub API modelu. Jednak modele Qt Model/View dają gotowe role, sygnały zmian i współpracę z proxy — to najlepszy wybór dla większych zbiorów."),
            tip("Trzymaj delegata lekkim", "Delegat jest tworzony i niszczony przy przewijaniu. Unikaj w nim ciężkich cieni, zagnieżdżonych ładowań obrazów i skomplikowanych bindingów. Jeśli element ma być naprawdę złożony, rozważ Loader lub komponent z jawnym stanem."),
            warn("Nie przypisuj do delegata właściwości o nazwie kolidującej z właściwościami modelu. QML może zgłosić błąd lub w nieoczekiwany sposób przesłonić rolę. Używaj nazw ról z modelu i prefiksu model., gdy to konieczne."),
            exercise("Lista projektów", "Zbuduj ProjectCard jako osobny plik QML z wymaganymi właściwościami i sygnałem. Wyświetl listę z modelu C++ lub listy obiektów. Sprawdź, że kliknięcie karty wywołuje akcję w rodzicu, a przewijanie nie tworzy wszystkich elementów naraz.", "Komponent ma wymagane właściwości", "Lista poprawnie mapuje role", "Delegat nie zawiera logiki biznesowej")
          ]),
          l("v5-04", "QML i C++: jedno API", 65, 60, "Rejestracja typów, właściwości, metody i własność obiektów po obu stronach.", [
            lead("QML jest świetny do prezentacji, ale logika należy do C++. Integracja polega na wystawieniu dobrze zaprojektowanego API: właściwości, sygnałów i metod, które QML może wywołać bez znajomości implementacji."),
            p("W Qt 6 typy C++ rejestruje się deklaratywnie przez makra <code>QML_ELEMENT</code> i moduł QML w CMake. Silnik zna wtedy typ pod nazwą klasy i może tworzyć jego instancje w QML. Alternatywą jest rejestracja w czasie działania, ale deklaratywne podejście jest czytelniejsze i lepiej wspierane przez narzędzia."),
            code("C++", "typ C++ widoczny w QML", `class ProjectModel : public QAbstractListModel {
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
            h("CMake dla modułu QML"),
            p("Aby QML_ELEMENT zadziałało, target musi być częścią modułu QML zarejestrowanego w CMake. Dla aplikacji najprościej użyć <code>qt_add_qml_module</code> i wskazać pliki QML oraz źródła C++."),
            code("CMake", "moduł QML", `qt_add_qml_module(app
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
            h("Właściwości i metody"),
            list(
              "<strong>Q_PROPERTY</strong> — wartość widoczna w QML; z NOTIFY aktualizuje bindingi.",
              "<strong>Q_INVOKABLE</strong> — metoda, którą można wywołać z QML.",
              "<strong>signals</strong> — zdarzenia; w QML stają się handlerami onNazwa.",
              "<strong>QML_SINGLETON</strong> — jeden współdzielony obiekt usługi.",
              "<strong>QML_ELEMENT</strong> — rejestracja typu jako elementu QML."
            ),
            note("Własność obiektów", "Obiekty utworzone w QML i przekazane do C++ mają własność po stronie QML, chyba że jawnie ustawisz CppOwnership. Złe założenia o czasie życia prowadzą do podwójnego zwolnienia lub wskaźników do usuniętych obiektów."),
            tip("Projektuj API pod QML", "QML lubi proste właściwości, sygnały i metody bez przeładowań. Jeśli metoda C++ wymaga skomplikowanego kontekstu, opakuj ją w model lub usługę o wąskim interfejsie."),
            warn("Nie wystawiaj do QML surowych wskaźników bez jasnej umowy własności. QML nie zna Twoich inteligentnych wskaźników i może zniszczyć obiekt w nieoczekiwanym momencie. Preferuj QObject z rodzicem albo wartość kopiowalną."),
            exercise("Model C++ w QML", "Wystaw listę projektów jako QAbstractListModel z rolami i metodą otwierania. W QML wyświetl ją przez ListView, a kliknięcie delegata wywołaj metodę modelu. Sprawdź aktualizację po dodaniu elementu z C++.", "Role są widoczne w delegacie", "Metoda sprawdza zakres", "Dodanie elementu aktualizuje listę")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: QML i Qt Quick",
      questions: [
        { q: "Co się dzieje, gdy w JavaScript przypiszesz nową wartość do właściwości powiązanej bindingiem?", options: ["Binding zostaje zachowany", "Binding zostaje zerwany i właściwość przestaje reagować na źródło", "QML zgłasza błąd kompilacji", "Wartość jest ignorowana"], answer: 1, explain: "Przypisanie imperatywne zastępuje binding. Od tego momentu właściwość nie jest już automatycznie aktualizowana." },
        { q: "Dlaczego ListView jest wydajny przy dużych zbiorach?", options: ["Kopiuje wszystkie dane do GPU", "Tworzy delegatów tylko dla widocznego obszaru i bufora", "Używa tylko modeli C++", "Wyłącza animacje"], answer: 1, explain: "ListView wirtualizuje elementy i tworzy ograniczoną liczbę delegatów, zamiast tworzyć obiekt dla każdego rekordu." },
        { q: "Do czego służy QML_ELEMENT?", options: ["Do oznaczania pliku QML", "Do rejestracji klasy C++ jako typu QML", "Do tworzenia animacji", "Do walidacji formularzy"], answer: 1, explain: "QML_ELEMENT sprawia, że klasa C++ jest dostępna w QML jako typ, zwykle w połączeniu z modułem QML w CMake." },
        { q: "Który element najlepiej nadaje się do rozmieszczenia kilku kontrolek w pionie?", options: ["Rectangle z anchors", "ColumnLayout", "ListView", "State"], answer: 1, explain: "ColumnLayout rozmieszcza dzieci w kolumnie i respektuje ich rozmiary oraz współczynniki rozciągania." }
      ]
    }
  });
})();
