/* SIGNAL — kurs 03: Widgety i layouty / Widgets and layouts */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "widzety",
    title: b("Widgety i layouty", "Widgets and layouts"),
    subtitle: b("Klasyczny interfejs Qt: okna, rozmieszczanie, styl i własne rysowanie.", "The classic Qt interface: windows, layout, styling and custom painting."),
    level: "Podstawy+",
    hours: 3,
    palette: ["#0d9488", "#0e9f6e"],
    motif: "widgets",
    icon: "grid",
    description: b(
      "QWidget, QMainWindow i QDialog, layouty, polityki rozmiaru, style QSS, palety i własny widget z QPainter. Kurs uczy budować interfejs, który zachowuje się dobrze przy zmianie rozmiaru, motywu i gęstości ekranu.",
      "QWidget, QMainWindow and QDialog, layouts, size policies, QSS style sheets, palettes and a custom widget with QPainter. The course teaches you to build an interface that behaves well when size, theme and screen density change."
    ),
    outcomes: [
      b("Budujesz okna i dialogi z poprawną hierarchią widgetów.", "You build windows and dialogs with a correct widget hierarchy."),
      b("Rozmieszczasz elementy layoutami zamiast stałych współrzędnych.", "You arrange elements with layouts instead of fixed coordinates."),
      b("Piszesz własny widget rysowany przez QPainter.", "You write a custom widget painted with QPainter.")
    ],
    modules: [
      {
        title: b("Struktura interfejsu", "Interface structure"),
        lessons: [
          l("v3-01", b("Okna, widgety i hierarchia", "Windows, widgets and hierarchy"), 50, 60,
            b("QWidget, QMainWindow, QDialog i różnice między show() a exec().", "QWidget, QMainWindow, QDialog and the difference between show() and exec()."), [
              lead(b(
                "Interfejs Qt Widgets to drzewo widgetów. Każdy element ma rodzica, pozycję w drzewie i politykę rozmiaru. Okno jest tylko korzeniem tego drzewa — reszta to kompozycja mniejszych elementów.",
                "A Qt Widgets interface is a tree of widgets. Every element has a parent, a position in the tree and a size policy. A window is just the root of that tree — the rest is a composition of smaller elements."
              )),
              p(b(
                "QWidget jest bazą dla wszystkich elementów interfejsu: przycisków, etykiet, pól tekstowych, paneli i okien. Widget bez rodzica staje się oknem najwyższego poziomu. Widget z rodzicem jest dzieckiem rysowanym wewnątrz rodzica i przycinanym do jego obszaru.",
                "QWidget is the base for all interface elements: buttons, labels, text fields, panels and windows. A widget without a parent becomes a top-level window. A widget with a parent is a child drawn inside the parent and clipped to its area."
              )),
              h(b("Trzy klasy, trzy role", "Three classes, three roles")),
              list(
                b("<strong>QWidget</strong> — dowolny element lub proste okno; dobra baza dla własnych komponentów.", "<strong>QWidget</strong> — any element or a simple window; a good base for custom components."),
                b("<strong>QMainWindow</strong> — okno z menu, paskami narzędzi, dokami i centralnym widgetem.", "<strong>QMainWindow</strong> — a window with menus, toolbars, docks and a central widget."),
                b("<strong>QDialog</strong> — okno dialogowe z przyciskami akceptacji i anulowania; może być modalne.", "<strong>QDialog</strong> — a dialog window with accept and cancel buttons; it can be modal.")
              ),
              code("C++", b("QMainWindow z centralnym widgetem", "QMainWindow with a central widget"), `auto *okno = new QMainWindow;
okno->setWindowTitle("Edytor");

auto *central = new QWidget(okno);
auto *layout = new QVBoxLayout(central);

auto *toolbar = okno->addToolBar("Główne");
toolbar->addAction("Otwórz");
toolbar->addAction("Zapisz");

auto *tekst = new QPlainTextEdit(central);
layout->addWidget(tekst);

okno->setCentralWidget(central);
okno->resize(900, 600);
okno->show();`),
              h(b("show() a exec()", "show() vs exec()")),
              p(b(
                "<code>show()</code> pokazuje okno i natychmiast wraca do wywołującego. <code>exec()</code> uruchamia lokalną pętlę zdarzeń i blokuje wywołanie do zamknięcia dialogu, zwracając kod wyniku. Dialog modalny blokuje interakcję z resztą aplikacji, więc używaj go tylko wtedy, gdy decyzja użytkownika jest naprawdę konieczna do dalszej pracy.",
                "<code>show()</code> displays the window and immediately returns to the caller. <code>exec()</code> runs a local event loop and blocks the call until the dialog is closed, returning a result code. A modal dialog blocks interaction with the rest of the application, so use it only when the user's decision is truly necessary to continue."
              )),
              code("C++", b("dialog modalny i niemodalny", "modal and modeless dialog"), `QDialog dialog(okno);
dialog.setWindowTitle("Potwierdzenie");
auto *layout = new QVBoxLayout(&dialog);
layout->addWidget(new QLabel("Kontynuować?", &dialog));

auto *buttons = new QDialogButtonBox(
    QDialogButtonBox::Ok | QDialogButtonBox::Cancel, &dialog);
layout->addWidget(buttons);

connect(buttons, &QDialogButtonBox::accepted, &dialog, &QDialog::accept);
connect(buttons, &QDialogButtonBox::rejected, &dialog, &QDialog::reject);

if (dialog.exec() == QDialog::Accepted) {
    // użytkownik potwierdził
}`),
              note(b("Rodzic a okno", "Parent vs window"), b(
                "Przekazanie rodzica w konstruktorze ustawia hierarchię i zwykle także środek okna nadrzędnego. Nie oznacza jednak, że widget musi być widoczny od razu — widoczność jest osobną decyzją.",
                "Passing a parent in the constructor establishes the hierarchy and usually also centres the widget over the parent window. It does not mean the widget has to be visible right away — visibility is a separate decision."
              )),
              tip(b("Buduj małe komponenty", "Build small components"), b(
                "Zamiast jednej ogromnej klasy okna twórz panele dziedziczące po QWidget. Każdy panel ma własny layout, sygnały i odpowiedzialność. Łatwiej je testować, przenosić i zmieniać.",
                "Instead of one huge window class, create panels that inherit from QWidget. Each panel has its own layout, signals and responsibility. They are easier to test, move and change."
              )),
              warn(b(
                "Nie ustawiaj stałych geometrii przez setGeometry w kodzie produkcyjnym. Po zmianie rozmiaru okna, czcionki lub języka interfejs się rozjedzie. Od rozmieszczania są layouty.",
                "Do not set fixed geometry with setGeometry in production code. When the window size, font or language changes, the interface falls apart. Layouts are there for positioning."
              )),
              exercise(b("Trzy rodzaje okien", "Three kinds of windows"), b(
                "Utwórz aplikację z QMainWindow, osobnym QDialog i panelem QWidget. Otwórz dialog modalnie oraz jako osobne okno i zaobserwuj różnicę w blokowaniu interakcji. Zapisz wnioski.",
                "Create an application with a QMainWindow, a separate QDialog and a QWidget panel. Open the dialog modally and as a separate window, and observe the difference in blocking interaction. Write down your conclusions."
              ),
                b("Każde okno ma jasnego rodzica", "Every window has a clear parent"),
                b("Dialog zwraca poprawny kod wyniku", "The dialog returns the correct result code"),
                b("Panel można osadzić w innym oknie", "The panel can be embedded in another window"))
            ]),
          l("v3-02", b("Layouty bez zgadywania", "Layouts without guesswork"), 55, 60,
            b("QVBoxLayout, QGridLayout, QFormLayout, rozpórki i polityki rozmiaru.", "QVBoxLayout, QGridLayout, QFormLayout, spacers and size policies."), [
              lead(b(
                "Layout to algorytm rozmieszczania, nie tabela współrzędnych. Dzięki niemu interfejs dostosowuje się do rozmiaru okna, długości tekstu i gęstości ekranu bez ręcznego przeliczania pikseli.",
                "A layout is a placement algorithm, not a table of coordinates. It lets the interface adapt to window size, text length and screen density without manually recalculating pixels."
              )),
              p(b(
                "Każdy widget ma politykę rozmiaru: czy może się rozciągać, czy woli pozostać przy swoim rozmiarze, jakie ma minimum i maksimum. Layout pyta widgety o <code>sizeHint()</code> i <code>minimumSizeHint()</code>, a następnie rozdziela dostępne miejsce według współczynników rozciągania.",
                "Every widget has a size policy: whether it can stretch, whether it prefers to keep its own size, and what its minimum and maximum are. The layout asks widgets for <code>sizeHint()</code> and <code>minimumSizeHint()</code>, then distributes the available space according to stretch factors."
              )),
              h(b("Podstawowe layouty", "Basic layouts")),
              list(
                b("<strong>QVBoxLayout / QHBoxLayout</strong> — pionowy i poziomy stos elementów.", "<strong>QVBoxLayout / QHBoxLayout</strong> — a vertical and horizontal stack of elements."),
                b("<strong>QGridLayout</strong> — siatka wierszy i kolumn z rozpiętościami.", "<strong>QGridLayout</strong> — a grid of rows and columns with spans."),
                b("<strong>QFormLayout</strong> — etykieta i pole w dwóch kolumnach, idealny do formularzy.", "<strong>QFormLayout</strong> — a label and field in two columns, ideal for forms."),
                b("<strong>QStackedLayout</strong> — wiele stron, widoczna jedna; dobry do kreatorów i zakładek.", "<strong>QStackedLayout</strong> — many pages, one visible; good for wizards and tabs.")
              ),
              code("C++", b("formularz z QFormLayout", "form using QFormLayout"), `auto *panel = new QWidget;
auto *form = new QFormLayout(panel);

auto *imie = new QLineEdit;
auto *email = new QLineEdit;
auto *zgoda = new QCheckBox("Akceptuję regulamin");
auto *zapisz = new QPushButton("Zapisz");

form->addRow("Imię:", imie);
form->addRow("E-mail:", email);
form->addRow(QString(), zgoda);
form->addRow(QString(), zapisz);

// Pole e-mail dostaje więcej miejsca w poziomie
email->setSizePolicy(QSizePolicy::Expanding, QSizePolicy::Fixed);`),
              h(b("Rozpórki i proporcje", "Spacers and proportions")),
              p(b(
                "Aby odsunąć elementy od siebie, użyj <code>addStretch()</code> lub <code>QSpacerItem</code>. Aby kontrolować proporcje, przekaż współczynnik rozciągania: <code>layout->addWidget(lista, 3)</code> i <code>layout->addWidget(szczegoly, 2)</code> sprawi, że lista zajmie 3/5 dostępnej szerokości. To czytelniejsze niż ręczne ustawianie minimum.",
                "To push elements apart, use <code>addStretch()</code> or <code>QSpacerItem</code>. To control proportions, pass a stretch factor: <code>layout->addWidget(lista, 3)</code> and <code>layout->addWidget(szczegoly, 2)</code> make the list take 3/5 of the available width. That is clearer than setting minimums by hand."
              )),
              code("C++", b("splitter zamiast sztywnych proporcji", "splitter instead of rigid proportions"), `auto *splitter = new QSplitter(Qt::Horizontal);
splitter->addWidget(listaProjektow);
splitter->addWidget(edytor);
splitter->setStretchFactor(0, 1);
splitter->setStretchFactor(1, 3);
splitter->setSizes({ 250, 750 });

panel->layout()->addWidget(splitter);`),
              note(b("Zagnieżdżanie jest normalne", "Nesting is normal"), b(
                "Dobry interfejs często składa się z layoutu pionowego, w którym każdy wiersz ma własny layout poziomy. Nie próbuj upchnąć wszystkiego w jednym QGridLayout — czytelność kodu ma znaczenie.",
                "A good interface often consists of a vertical layout where each row has its own horizontal layout. Do not try to cram everything into a single QGridLayout — code readability matters."
              )),
              tip(b("Sprawdź przy 200% skali", "Check at 200% scale"), b(
                "Ustaw skalę systemową na 200% i przetestuj najdłuższe tłumaczenia. Layout, który wygląda dobrze tylko przy 100% i polskim tekście, nie jest gotowy do wydania.",
                "Set the system scale to 200% and test the longest translations. A layout that only looks good at 100% with Polish text is not ready to ship."
              )),
              warn(b(
                "Ustawianie fixedSize na wszystkim zabija elastyczność. Jeśli musisz ograniczyć rozmiar, użyj minimalnych i maksymalnych wartości oraz polityk rozmiaru, a nie sztywnych pikseli.",
                "Setting fixedSize on everything kills flexibility. If you must constrain size, use minimum and maximum values and size policies rather than hard-coded pixels."
              )),
              exercise(b("Responsywny panel", "Responsive panel"), b(
                "Zbuduj okno z listą po lewej i szczegółami po prawej, rozdzielone QSplitter. Nad listą umieść pole wyszukiwania, a pod nią przyciski. Sprawdź zachowanie przy zmianie rozmiaru i przy długich tekstach.",
                "Build a window with a list on the left and details on the right, separated by a QSplitter. Put a search field above the list and buttons below it. Check behaviour when resizing and with long texts."
              ),
                b("Brak stałych współrzędnych", "No fixed coordinates"),
                b("Splitter pozwala zmienić proporcje", "The splitter lets you change proportions"),
                b("Najdłuższy tekst nie ucina akcji", "The longest text does not clip actions"))
            ])
        ]
      },
      {
        title: b("Wygląd i własne rysowanie", "Appearance and custom painting"),
        lessons: [
          l("v3-03", b("Styl, QSS i ekrany HiDPI", "Styling, QSS and HiDPI screens"), 50, 60,
            b("Stylesheety, paleta, właściwości dynamiczne i poprawne skalowanie.", "Style sheets, palette, dynamic properties and correct scaling."), [
              lead(b(
                "Qt Widgets wygląda jak system, dopóki nie powiesz inaczej. QSS pozwala zmienić wygląd bez przepisywania logiki, ale ma własne zasady i pułapki. Najlepsze rezultaty daje połączenie palety, stylu i świadomego skalowania.",
                "Qt Widgets looks native until you say otherwise. QSS lets you change the appearance without rewriting logic, but it has its own rules and pitfalls. The best results come from combining palette, style and deliberate scaling."
              )),
              p(b(
                "Arkusz stylów Qt przypomina CSS, ale nie jest CSS-em przeglądarki. Selekcjonuje klasy Qt, nazwy obiektów i właściwości dynamiczne. Można go ustawić globalnie na QApplication albo lokalnie na konkretnym widgecie. Styl dziedziczy się po hierarchii, co bywa pomocne, a czasem zaskakujące.",
                "A Qt style sheet resembles CSS, but it is not browser CSS. It selects Qt classes, object names and dynamic properties. You can set it globally on QApplication or locally on a specific widget. Styles are inherited down the hierarchy, which is sometimes helpful and sometimes surprising."
              )),
              code("C++", b("QSS z selektorem po nazwie", "QSS with a selector by name"), `panel->setObjectName("sidebar");
panel->setStyleSheet(R"(
    QWidget#sidebar {
        background: #0b3d2c;
        border-right: 1px solid rgba(255, 255, 255, 0.12);
    }
    QWidget#sidebar QPushButton {
        color: #d1fae5;
        background: transparent;
        border: none;
        padding: 8px 14px;
        text-align: left;
    }
    QWidget#sidebar QPushButton:hover {
        background: rgba(14, 159, 110, 0.25);
    }
)");`),
              h(b("Właściwości dynamiczne", "Dynamic properties")),
              p(b(
                "Gdy stan widgetu zmienia się w czasie, nie twórz dziesiątek klas. Ustaw właściwość dynamiczną i odśwież styl. QSS może reagować na wartość przez selektor <code>[stan=&quot;blad&quot;]</code>.",
                "When a widget's state changes over time, do not create dozens of classes. Set a dynamic property and refresh the style. QSS can react to the value through the selector <code>[stan=&quot;blad&quot;]</code>."
              )),
              code("C++", b("właściwość dynamiczna", "dynamic property"), `pole->setProperty("stan", "blad");
pole->style()->unpolish(pole);
pole->style()->polish(pole);
pole->update();

// QLineEdit[stan="blad"] { border: 1px solid #dc2626; }`),
              h(b("HiDPI i ikony", "HiDPI and icons")),
              p(b(
                "Nowoczesne ekrany mają różne współczynniki skalowania. Qt 6 domyślnie radzi sobie z tym dobrze, ale obrazy bitmapowe nadal mogą być rozmyte. Używaj ikon SVG, zasobów w wielu rozdzielczościach i <code>QIcon::fromTheme</code>, gdy zależy Ci na spójności z systemem.",
                "Modern screens have different scaling factors. Qt 6 handles this well by default, but bitmap images can still look blurry. Use SVG icons, multi-resolution assets and <code>QIcon::fromTheme</code> when consistency with the system matters."
              )),
              list(
                b("<strong>SVG</strong> — skaluje się bez utraty jakości; preferowane dla ikon interfejsu.", "<strong>SVG</strong> — scales without loss of quality; preferred for interface icons."),
                b("<strong>PNG w @2x</strong> — dobre dla złożonych ilustracji, jeśli nie ma SVG.", "<strong>PNG at @2x</strong> — good for complex illustrations when SVG is not available."),
                b("<strong>devicePixelRatio</strong> — sprawdzaj przy ręcznym rysowaniu i cache'owaniu pixmap.", "<strong>devicePixelRatio</strong> — check it when painting manually and caching pixmaps."),
                b("<strong>QPalette</strong> — właściwe miejsce na kolory semantyczne, jeśli chcesz wspierać motywy systemowe.", "<strong>QPalette</strong> — the right place for semantic colours if you want to support system themes.")
              ),
              note(b("QSS a QPalette", "QSS vs QPalette"), b(
                "QSS wygrywa z paletą dla właściwości, które jawnie ustawia. Mieszanie obu mechanizmów bez planu prowadzi do elementów, które nie reagują na zmianę motywu. Wybierz jeden główny sposób stylowania i traktuj drugi jako uzupełnienie.",
                "QSS wins over the palette for properties it explicitly sets. Mixing both mechanisms without a plan leaves elements that do not respond to theme changes. Pick one primary styling approach and treat the other as a supplement."
              )),
              tip(b("Styl trzymaj w zasobach", "Keep styles in resources"), b(
                "Plik QSS dodany do Qt Resource System jest wkompilowany w aplikację i dostępny pod ścieżką :/style/app.qss. Unikasz zależności od katalogu roboczego i możesz łatwo podmienić motyw.",
                "A QSS file added to the Qt Resource System is compiled into the application and available at :/style/app.qss. You avoid depending on the working directory and can swap themes easily."
              )),
              warn(b(
                "Nie styluj wszystkich QPushButton globalnie bez selektora kontekstu. W dużych aplikacjach taki styl psuje dialogi systemowe, menu i widżety firm trzecich. Ograniczaj zasięg przez objectName lub klasę nadrzędną.",
                "Do not style all QPushButton widgets globally without a context selector. In large applications such a style breaks system dialogs, menus and third-party widgets. Limit the scope with an objectName or a parent class."
              )),
              exercise(b("Dwa motywy", "Two themes"), b(
                "Przygotuj dwa pliki QSS — jasny i ciemny — i przełączaj je przyciskiem. Użyj właściwości dynamicznej do oznaczenia aktywnego motywu. Sprawdź, że zmiana nie gubi stanu pól.",
                "Prepare two QSS files — light and dark — and switch between them with a button. Use a dynamic property to mark the active theme. Verify that switching does not lose field state."
              ),
                b("Motywy są w zasobach", "Themes are stored in resources"),
                b("Przełączenie nie wymaga restartu", "Switching does not require a restart"),
                b("Kolory mają wystarczający kontrast", "Colours have sufficient contrast"))
            ]),
          l("v3-04", b("Własny widget i QPainter", "Custom widget and QPainter"), 60, 60,
            b("paintEvent, sizeHint, współrzędne i rysowanie, które nie mruga.", "paintEvent, sizeHint, coordinates and painting that does not flicker."), [
              lead(b(
                "Czasem żaden gotowy widget nie wystarcza. Wtedy dziedziczysz po QWidget i rysujesz w paintEvent. To potężne narzędzie, ale wymaga zrozumienia, kiedy Qt wywołuje malowanie i jak nie marnować pracy.",
                "Sometimes no built-in widget is enough. Then you inherit from QWidget and paint in paintEvent. It is a powerful tool, but it requires understanding when Qt triggers painting and how not to waste work."
              )),
              p(b(
                "Widget nie rysuje się sam. Qt wysyła zdarzenie QEvent::Paint, a metoda <code>paintEvent</code> otrzymuje QPainter przygotowany do rysowania w obszarze wymagającym odświeżenia. Nie tworzysz paintera na zewnątrz tej metody i nie rysujesz poza nią.",
                "A widget does not paint itself. Qt sends a QEvent::Paint event, and the <code>paintEvent</code> method receives a QPainter prepared to draw in the region that needs repainting. You do not create the painter outside this method, and you do not paint outside it."
              )),
              h(b("Minimalny własny widget", "A minimal custom widget")),
              code("C++", b("wskaźnik postępu", "progress bar"), `class Postep : public QWidget {
    Q_OBJECT
public:
    explicit Postep(QWidget *parent = nullptr) : QWidget(parent) {}

    void ustawWartosc(int procent)
    {
        procent = qBound(0, procent, 100);
        if (procent == m_procent) {
            return;
        }
        m_procent = procent;
        update(); // zaplanuj odświeżenie, nie rysuj od razu
    }

    QSize sizeHint() const override { return { 240, 12 }; }

protected:
    void paintEvent(QPaintEvent *) override
    {
        QPainter painter(this);
        painter.setRenderHint(QPainter::Antialiasing);

        const QRectF tor = rect().adjusted(0, 2, 0, -2);
        painter.setPen(Qt::NoPen);
        painter.setBrush(QColor("#d1fae5"));
        painter.drawRoundedRect(tor, 5, 5);

        QRectF wypelnienie = tor;
        wypelnienie.setWidth(tor.width() * m_procent / 100.0);
        painter.setBrush(QColor("#0e9f6e"));
        painter.drawRoundedRect(wypelnienie, 5, 5);
    }

private:
    int m_procent = 0;
};`),
              h(b("update() zamiast repaint()", "update() instead of repaint()")),
              p(b(
                "<code>update()</code> planuje odświeżenie i łączy wiele żądań w jedno malowanie. <code>repaint()</code> wymusza natychmiastowe malowanie i może powodować migotanie oraz spadki wydajności. W praktyce prawie zawsze używaj <code>update()</code>.",
                "<code>update()</code> schedules a repaint and coalesces multiple requests into a single paint pass. <code>repaint()</code> forces immediate painting and can cause flicker and performance drops. In practice, almost always use <code>update()</code>."
              )),
              p(b(
                "Do rysowania skomplikowanych, przesuwanych obiektów lepszy bywa QGraphicsView. Świetnie obsługuje transformacje, kolizje, selekcję i wiele elementów. Własny paintEvent jest właściwy dla kompaktowych kontrolek: wskaźników, wykresów, miniaturek i niestandardowych przycisków.",
                "For drawing complex, moving objects, QGraphicsView is often better. It handles transformations, collisions, selection and many items well. A custom paintEvent is right for compact controls: gauges, charts, thumbnails and custom buttons."
              )),
              note(b("Współrzędne widgetu", "Widget coordinates"), b(
                "Punkt (0,0) znajduje się w lewym górnym rogu widgetu. Rysowanie poza rect() jest przycinane. Jeśli potrzebujesz marginesów, oblicz je od rozmiaru, a nie od stałych pikseli.",
                "The point (0,0) is in the top-left corner of the widget. Drawing outside rect() is clipped. If you need margins, compute them from the size rather than from fixed pixels."
              )),
              tip(b("Uwzględnij devicePixelRatio", "Account for devicePixelRatio"), b(
                "Przy ręcznym tworzeniu QPixmap i cache'owaniu ustaw rozmiar w pikselach urządzenia i wywołaj setDevicePixelRatio. Inaczej na ekranie HiDPI obraz będzie rozmyty lub za mały.",
                "When creating QPixmap manually and caching it, set the size in device pixels and call setDevicePixelRatio. Otherwise the image will be blurry or too small on a HiDPI screen."
              )),
              warn(b(
                "Nie wykonuj ciężkich obliczeń w paintEvent. Ta metoda może być wywoływana wielokrotnie, także przy zmianie fokusu czy odkryciu okna. Przygotuj dane wcześniej i tylko je rysuj.",
                "Do not perform heavy computations in paintEvent. This method can be called many times, including on focus changes or when the window is uncovered. Prepare the data beforehand and only draw it."
              )),
              exercise(b("Widget z interakcją", "Widget with interaction"), b(
                "Rozbuduj wskaźnik postępu o obsługę myszy: kliknięcie ustawia wartość proporcjonalnie do pozycji. Dodaj obsługę klawiatury i fokusu, a następnie sprawdź, że widget działa przy skalowaniu 100% i 200%.",
                "Extend the progress bar with mouse handling: a click sets the value proportionally to the position. Add keyboard and focus handling, then verify that the widget works at 100% and 200% scaling."
              ),
                b("sizeHint jest sensowny", "sizeHint is sensible"),
                b("update() nie jest wywoływane w pętli", "update() is not called in a loop"),
                b("Klawiatura i mysz dają ten sam wynik", "Keyboard and mouse produce the same result"))
            ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: widgety i layouty", "Knowledge check: widgets and layouts"),
      questions: [
        { q: b("Dlaczego nie należy rozmieszczać widgetów przez setGeometry?", "Why should you not position widgets with setGeometry?"), options: [b("Jest wolniejsze od layoutów", "It is slower than layouts"), b("Interfejs przestaje reagować na zmianę rozmiaru, czcionki i języka", "The interface stops responding to changes in size, font and language"), b("Qt nie pozwala tego robić", "Qt does not allow it"), b("Layouty nie obsługują marginesów", "Layouts do not support margins")], answer: 1, explain: b("Stałe współrzędne nie dostosowują się do zmian rozmiaru, tekstu ani skali ekranu. Layouty robią to automatycznie.", "Fixed coordinates do not adapt to changes in size, text or screen scale. Layouts do that automatically.") },
        { q: b("Który layout najlepiej nadaje się do formularza etykieta–pole?", "Which layout is best suited to a label–field form?"), options: [b("QStackedLayout", "QStackedLayout"), b("QFormLayout", "QFormLayout"), b("QGridLayout wyłącznie", "QGridLayout only"), b("QHBoxLayout bez etykiet", "QHBoxLayout without labels")], answer: 1, explain: b("QFormLayout jest zaprojektowany do par etykieta–pole i poprawnie wyrównuje obie kolumny.", "QFormLayout is designed for label–field pairs and aligns both columns correctly.") },
        { q: b("Co robi update() w własnym widgecie?", "What does update() do in a custom widget?"), options: [b("Natychmiast rysuje widget", "It paints the widget immediately"), b("Planuje odświeżenie i łączy wiele żądań", "It schedules a repaint and coalesces multiple requests"), b("Zmienia rozmiar widgetu", "It resizes the widget"), b("Czyści bufor obrazu", "It clears the image buffer")], answer: 1, explain: b("update() zgłasza potrzebę odświeżenia. Qt wywoła paintEvent w odpowiednim momencie, łącząc wiele żądań.", "update() signals that a repaint is needed. Qt will call paintEvent at the right moment, coalescing multiple requests.") },
        { q: b("Do czego służy właściwość dynamiczna widgetu?", "What is a widget's dynamic property used for?"), options: [b("Do przechowywania dużych danych binarnych", "Storing large binary data"), b("Do oznaczania stanu, który może być użyty w selektorze QSS", "Marking a state that can be used in a QSS selector"), b("Do tworzenia nowych wątków", "Creating new threads"), b("Do rejestracji typu w QML", "Registering a type in QML")], answer: 1, explain: b("Właściwość dynamiczna pozwala oznaczyć stan obiektu i stylować go selektorem [nazwa=wartość] po odświeżeniu stylu.", "A dynamic property lets you mark an object's state and style it with the [name=value] selector after refreshing the style.") }
      ]
    }
  });
})();
