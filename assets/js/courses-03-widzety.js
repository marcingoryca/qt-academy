/* SIGNAL — kurs 03: Widgety i layouty */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "widzety",
    title: "Widgety i layouty",
    subtitle: "Klasyczny interfejs Qt: okna, rozmieszczanie, styl i własne rysowanie.",
    level: "Podstawy+",
    hours: 3,
    palette: ["#0d9488", "#0e9f6e"],
    motif: "widgets",
    icon: "grid",
    description: "QWidget, QMainWindow i QDialog, layouty, polityki rozmiaru, style QSS, palety i własny widget z QPainter. Kurs uczy budować interfejs, który zachowuje się dobrze przy zmianie rozmiaru, motywu i gęstości ekranu.",
    outcomes: [
      "Budujesz okna i dialogi z poprawną hierarchią widgetów.",
      "Rozmieszczasz elementy layoutami zamiast stałych współrzędnych.",
      "Piszesz własny widget rysowany przez QPainter."
    ],
    modules: [
      {
        title: "Struktura interfejsu",
        lessons: [
          l("v3-01", "Okna, widgety i hierarchia", 50, 60, "QWidget, QMainWindow, QDialog i różnice między show() a exec().", [
            lead("Interfejs Qt Widgets to drzewo widgetów. Każdy element ma rodzica, pozycję w drzewie i politykę rozmiaru. Okno jest tylko korzeniem tego drzewa — reszta to kompozycja mniejszych elementów."),
            p("QWidget jest bazą dla wszystkich elementów interfejsu: przycisków, etykiet, pól tekstowych, paneli i okien. Widget bez rodzica staje się oknem najwyższego poziomu. Widget z rodzicem jest dzieckiem rysowanym wewnątrz rodzica i przycinanym do jego obszaru."),
            h("Trzy klasy, trzy role"),
            list(
              "<strong>QWidget</strong> — dowolny element lub proste okno; dobra baza dla własnych komponentów.",
              "<strong>QMainWindow</strong> — okno z menu, paskami narzędzi, dokami i centralnym widgetem.",
              "<strong>QDialog</strong> — okno dialogowe z przyciskami akceptacji i anulowania; może być modalne."
            ),
            code("C++", "QMainWindow z centralnym widgetem", `auto *okno = new QMainWindow;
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
            h("show() a exec()"),
            p("<code>show()</code> pokazuje okno i natychmiast wraca do wywołującego. <code>exec()</code> uruchamia lokalną pętlę zdarzeń i blokuje wywołanie do zamknięcia dialogu, zwracając kod wyniku. Dialog modalny blokuje interakcję z resztą aplikacji, więc używaj go tylko wtedy, gdy decyzja użytkownika jest naprawdę konieczna do dalszej pracy."),
            code("C++", "dialog modalny i niemodalny", `QDialog dialog(okno);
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
            note("Rodzic a okno", "Przekazanie rodzica w konstruktorze ustawia hierarchię i zwykle także środek okna nadrzędnego. Nie oznacza jednak, że widget musi być widoczny od razu — widoczność jest osobną decyzją."),
            tip("Buduj małe komponenty", "Zamiast jednej ogromnej klasy okna twórz panele dziedziczące po QWidget. Każdy panel ma własny layout, sygnały i odpowiedzialność. Łatwiej je testować, przenosić i zmieniać."),
            warn("Nie ustawiaj stałych geometrii przez setGeometry w kodzie produkcyjnym. Po zmianie rozmiaru okna, czcionki lub języka interfejs się rozjedzie. Od rozmieszczania są layouty."),
            exercise("Trzy rodzaje okien", "Utwórz aplikację z QMainWindow, osobnym QDialog i panelem QWidget. Otwórz dialog modalnie oraz jako osobne okno i zaobserwuj różnicę w blokowaniu interakcji. Zapisz wnioski.", "Każde okno ma jasnego rodzica", "Dialog zwraca poprawny kod wyniku", "Panel można osadzić w innym oknie")
          ]),
          l("v3-02", "Layouty bez zgadywania", 55, 60, "QVBoxLayout, QGridLayout, QFormLayout, rozpórki i polityki rozmiaru.", [
            lead("Layout to algorytm rozmieszczania, nie tabela współrzędnych. Dzięki niemu interfejs dostosowuje się do rozmiaru okna, długości tekstu i gęstości ekranu bez ręcznego przeliczania pikseli."),
            p("Każdy widget ma politykę rozmiaru: czy może się rozciągać, czy woli pozostać przy swoim rozmiarze, jakie ma minimum i maksimum. Layout pyta widgety o <code>sizeHint()</code> i <code>minimumSizeHint()</code>, a następnie rozdziela dostępne miejsce według współczynników rozciągania."),
            h("Podstawowe layouty"),
            list(
              "<strong>QVBoxLayout / QHBoxLayout</strong> — pionowy i poziomy stos elementów.",
              "<strong>QGridLayout</strong> — siatka wierszy i kolumn z rozpiętościami.",
              "<strong>QFormLayout</strong> — etykieta i pole w dwóch kolumnach, idealny do formularzy.",
              "<strong>QStackedLayout</strong> — wiele stron, widoczna jedna; dobry do kreatorów i zakładek."
            ),
            code("C++", "formularz z QFormLayout", `auto *panel = new QWidget;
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
            h("Rozpórki i proporcje"),
            p("Aby odsunąć elementy od siebie, użyj <code>addStretch()</code> lub <code>QSpacerItem</code>. Aby kontrolować proporcje, przekaż współczynnik rozciągania: <code>layout->addWidget(lista, 3)</code> i <code>layout->addWidget(szczegoly, 2)</code> sprawi, że lista zajmie 3/5 dostępnej szerokości. To czytelniejsze niż ręczne ustawianie minimum."),
            code("C++", "splitter zamiast sztywnych proporcji", `auto *splitter = new QSplitter(Qt::Horizontal);
splitter->addWidget(listaProjektow);
splitter->addWidget(edytor);
splitter->setStretchFactor(0, 1);
splitter->setStretchFactor(1, 3);
splitter->setSizes({ 250, 750 });

panel->layout()->addWidget(splitter);`),
            note("Zagnieżdżanie jest normalne", "Dobry interfejs często składa się z layoutu pionowego, w którym każdy wiersz ma własny layout poziomy. Nie próbuj upchnąć wszystkiego w jednym QGridLayout — czytelność kodu ma znaczenie."),
            tip("Sprawdź przy 200% skali", "Ustaw skalę systemową na 200% i przetestuj najdłuższe tłumaczenia. Layout, który wygląda dobrze tylko przy 100% i polskim tekście, nie jest gotowy do wydania."),
            warn("Ustawianie fixedSize na wszystkim zabija elastyczność. Jeśli musisz ograniczyć rozmiar, użyj minimalnych i maksymalnych wartości oraz polityk rozmiaru, a nie sztywnych pikseli."),
            exercise("Responsywny panel", "Zbuduj okno z listą po lewej i szczegółami po prawej, rozdzielone QSplitter. Nad listą umieść pole wyszukiwania, a pod nią przyciski. Sprawdź zachowanie przy zmianie rozmiaru i przy długich tekstach.", "Brak stałych współrzędnych", "Splitter pozwala zmienić proporcje", "Najdłuższy tekst nie ucina akcji")
          ])
        ]
      },
      {
        title: "Wygląd i własne rysowanie",
        lessons: [
          l("v3-03", "Styl, QSS i ekrany HiDPI", 50, 60, "Stylesheety, paleta, właściwości dynamiczne i poprawne skalowanie.", [
            lead("Qt Widgets wygląda jak system, dopóki nie powiesz inaczej. QSS pozwala zmienić wygląd bez przepisywania logiki, ale ma własne zasady i pułapki. Najlepsze rezultaty daje połączenie palety, stylu i świadomego skalowania."),
            p("Arkusz stylów Qt przypomina CSS, ale nie jest CSS-em przeglądarki. Selekcjonuje klasy Qt, nazwy obiektów i właściwości dynamiczne. Można go ustawić globalnie na QApplication albo lokalnie na konkretnym widgecie. Styl dziedziczy się po hierarchii, co bywa pomocne, a czasem zaskakujące."),
            code("C++", "QSS z selektorem po nazwie", `panel->setObjectName("sidebar");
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
            h("Właściwości dynamiczne"),
            p("Gdy stan widgetu zmienia się w czasie, nie twórz dziesiątek klas. Ustaw właściwość dynamiczną i odśwież styl. QSS może reagować na wartość przez selektor <code>[stan=&quot;blad&quot;]</code>."),
            code("C++", "właściwość dynamiczna", `pole->setProperty("stan", "blad");
pole->style()->unpolish(pole);
pole->style()->polish(pole);
pole->update();

// QLineEdit[stan="blad"] { border: 1px solid #dc2626; }`),
            h("HiDPI i ikony"),
            p("Nowoczesne ekrany mają różne współczynniki skalowania. Qt 6 domyślnie radzi sobie z tym dobrze, ale obrazy bitmapowe nadal mogą być rozmyte. Używaj ikon SVG, zasobów w wielu rozdzielczościach i <code>QIcon::fromTheme</code>, gdy zależy Ci na spójności z systemem."),
            list(
              "<strong>SVG</strong> — skaluje się bez utraty jakości; preferowane dla ikon interfejsu.",
              "<strong>PNG w @2x</strong> — dobre dla złożonych ilustracji, jeśli nie ma SVG.",
              "<strong>devicePixelRatio</strong> — sprawdzaj przy ręcznym rysowaniu i cache'owaniu pixmap.",
              "<strong>QPalette</strong> — właściwe miejsce na kolory semantyczne, jeśli chcesz wspierać motywy systemowe."
            ),
            note("QSS a QPalette", "QSS wygrywa z paletą dla właściwości, które jawnie ustawia. Mieszanie obu mechanizmów bez planu prowadzi do elementów, które nie reagują na zmianę motywu. Wybierz jeden główny sposób stylowania i traktuj drugi jako uzupełnienie."),
            tip("Styl trzymaj w zasobach", "Plik QSS dodany do Qt Resource System jest wkompilowany w aplikację i dostępny pod ścieżką :/style/app.qss. Unikasz zależności od katalogu roboczego i możesz łatwo podmienić motyw."),
            warn("Nie styluj wszystkich QPushButton globalnie bez selektora kontekstu. W dużych aplikacjach taki styl psuje dialogi systemowe, menu i widżety firm trzecich. Ograniczaj zasięg przez objectName lub klasę nadrzędną."),
            exercise("Dwa motywy", "Przygotuj dwa pliki QSS — jasny i ciemny — i przełączaj je przyciskiem. Użyj właściwości dynamicznej do oznaczenia aktywnego motywu. Sprawdź, że zmiana nie gubi stanu pól.", "Motywy są w zasobach", "Przełączenie nie wymaga restartu", "Kolory mają wystarczający kontrast")
          ]),
          l("v3-04", "Własny widget i QPainter", 60, 60, "paintEvent, sizeHint, współrzędne i rysowanie, które nie mruga.", [
            lead("Czasem żaden gotowy widget nie wystarcza. Wtedy dziedziczysz po QWidget i rysujesz w paintEvent. To potężne narzędzie, ale wymaga zrozumienia, kiedy Qt wywołuje malowanie i jak nie marnować pracy."),
            p("Widget nie rysuje się sam. Qt wysyła zdarzenie QEvent::Paint, a metoda <code>paintEvent</code> otrzymuje QPainter przygotowany do rysowania w obszarze wymagającym odświeżenia. Nie tworzysz paintera na zewnątrz tej metody i nie rysujesz poza nią."),
            h("Minimalny własny widget"),
            code("C++", "wskaźnik postępu", `class Postep : public QWidget {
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
            h("update() zamiast repaint()"),
            p("<code>update()</code> planuje odświeżenie i łączy wiele żądań w jedno malowanie. <code>repaint()</code> wymusza natychmiastowe malowanie i może powodować migotanie oraz spadki wydajności. W praktyce prawie zawsze używaj <code>update()</code>."),
            p("Do rysowania skomplikowanych, przesuwanych obiektów lepszy bywa QGraphicsView. Świetnie obsługuje transformacje, kolizje, selekcję i wiele elementów. Własny paintEvent jest właściwy dla kompaktowych kontrolek: wskaźników, wykresów, miniaturek i niestandardowych przycisków."),
            note("Współrzędne widgetu", "Punkt (0,0) znajduje się w lewym górnym rogu widgetu. Rysowanie poza rect() jest przycinane. Jeśli potrzebujesz marginesów, oblicz je od rozmiaru, a nie od stałych pikseli."),
            tip("Uwzględnij devicePixelRatio", "Przy ręcznym tworzeniu QPixmap i cache'owaniu ustaw rozmiar w pikselach urządzenia i wywołaj setDevicePixelRatio. Inaczej na ekranie HiDPI obraz będzie rozmyty lub za mały."),
            warn("Nie wykonuj ciężkich obliczeń w paintEvent. Ta metoda może być wywoływana wielokrotnie, także przy zmianie fokusu czy odkryciu okna. Przygotuj dane wcześniej i tylko je rysuj."),
            exercise("Widget z interakcją", "Rozbuduj wskaźnik postępu o obsługę myszy: kliknięcie ustawia wartość proporcjonalnie do pozycji. Dodaj obsługę klawiatury i fokusu, a następnie sprawdź, że widget działa przy skalowaniu 100% i 200%.", "sizeHint jest sensowny", "update() nie jest wywoływane w pętli", "Klawiatura i mysz dają ten sam wynik")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: widgety i layouty",
      questions: [
        { q: "Dlaczego nie należy rozmieszczać widgetów przez setGeometry?", options: ["Jest wolniejsze od layoutów", "Interfejs przestaje reagować na zmianę rozmiaru, czcionki i języka", "Qt nie pozwala tego robić", "Layouty nie obsługują marginesów"], answer: 1, explain: "Stałe współrzędne nie dostosowują się do zmian rozmiaru, tekstu ani skali ekranu. Layouty robią to automatycznie." },
        { q: "Który layout najlepiej nadaje się do formularza etykieta–pole?", options: ["QStackedLayout", "QFormLayout", "QGridLayout wyłącznie", "QHBoxLayout bez etykiet"], answer: 1, explain: "QFormLayout jest zaprojektowany do par etykieta–pole i poprawnie wyrównuje obie kolumny." },
        { q: "Co robi update() w własnym widgecie?", options: ["Natychmiast rysuje widget", "Planuje odświeżenie i łączy wiele żądań", "Zmienia rozmiar widgetu", "Czyści bufor obrazu"], answer: 1, explain: "update() zgłasza potrzebę odświeżenia. Qt wywoła paintEvent w odpowiednim momencie, łącząc wiele żądań." },
        { q: "Do czego służy właściwość dynamiczna widgetu?", options: ["Do przechowywania dużych danych binarnych", "Do oznaczania stanu, który może być użyty w selektorze QSS", "Do tworzenia nowych wątków", "Do rejestracji typu w QML"], answer: 1, explain: "Właściwość dynamiczna pozwala oznaczyć stan obiektu i stylować go selektorem [nazwa=wartość] po odświeżeniu stylu." }
      ]
    }
  });
})();
