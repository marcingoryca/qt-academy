/* SIGNAL — kurs 04: Model/View */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "modele",
    title: "Model/View",
    subtitle: "Dane, widok i delegat — architektura list, tabel i drzew bez kopiowania stanu.",
    level: "Średni",
    hours: 3,
    palette: ["#0e7490", "#14b8a6"],
    motif: "table",
    icon: "layers",
    description: "Model/view od podstaw: QModelIndex, role, własny model tabeli, edycja z zachowaniem spójności, sortowanie przez proxy i delegaty rysujące komórki. Kurs pokazuje, dlaczego modele są szybsze i czystsze niż ręczne wypełnianie widoków.",
    outcomes: [
      "Rozumiesz podział odpowiedzialności modelu, widoku i delegata.",
      "Piszesz własny model tabeli z poprawnymi sygnałami zmian.",
      "Filtrujesz, sortujesz i rysujesz dane przez proxy oraz delegaty."
    ],
    modules: [
      {
        title: "Fundament architektury",
        lessons: [
          l("v4-01", "Model, widok i QModelIndex", 50, 60, "Dlaczego widok nie przechowuje danych i czym są role.", [
            lead("W Qt dane i ich prezentacja są rozdzielone. Model odpowiada na pytania o strukturę i zawartość, widok decyduje, jak je pokazać, a delegat odpowiada za rysowanie i edycję pojedynczej komórki."),
            p("To rozdzielenie ma wymierne korzyści. Ten sam model może obsługiwać QListView, QTableView i QTreeView. Widok nie kopiuje danych, tylko pyta model o to, co akurat wyświetla. Przy dużych zbiorach widok pobiera tylko widoczne elementy, a filtrowanie i sortowanie mogą działać w warstwie proxy."),
            h("QModelIndex: adres komórki"),
            p("Indeks opisuje pozycję w modelu: wiersz, kolumnę i wskaźnik do modelu. Jest lekki i tymczasowy — po zmianie struktury modelu może stać się nieaktualny. Dlatego nie przechowuj indeksów długoterminowo; używaj <code>QPersistentModelIndex</code>, jeśli naprawdę musisz śledzić pozycję."),
            code("C++", "QStringListModel i role", `auto *model = new QStringListModel({"Projekt A", "Projekt B"}, this);
auto *widok = new QListView(this);
widok->setModel(model);

// Widok pyta model o dane dla roli DisplayRole.
// Model może zwrócić inne dane dla ToolTipRole, DecorationRole,
// EditRole czy własnych ról zdefiniowanych przez aplikację.

connect(widok, &QListView::clicked, this, [model](const QModelIndex &index) {
    qInfo() << "Wybrano:" << model->data(index, Qt::DisplayRole).toString();
});`),
            h("Role: wiele twarzy jednej komórki"),
            list(
              "<strong>Qt::DisplayRole</strong> — tekst widoczny w komórce.",
              "<strong>Qt::DecorationRole</strong> — ikona lub kolor obok tekstu.",
              "<strong>Qt::ToolTipRole</strong> — podpowiedź po najechaniu.",
              "<strong>Qt::EditRole</strong> — wartość używana przy edycji; może różnić się od wyświetlanej.",
              "<strong>Qt::CheckStateRole</strong> — stan checkboxa w komórce.",
              "<strong>Qt::UserRole</strong> — początek własnych ról aplikacji."
            ),
            note("Widok nie wie, czym są dane", "QTableView nie zna typu Twojego rekordu. Otrzymuje QVariant i role. To pozwala używać tego samego widoku dla zupełnie różnych modeli, ale wymaga dyscypliny w zwracaniu spójnych typów."),
            tip("Zacznij od gotowego modelu", "QStringListModel, QStandardItemModel i QFileSystemModel świetnie nadają się do prototypów oraz prostych przypadków. Własny model pisz wtedy, gdy masz już konkretny typ danych i chcesz uniknąć duplikowania stanu."),
            warn("Mieszanie QStandardItemModel z własną listą rekordów prowadzi do dwóch źródeł prawdy. Zdecyduj: albo model jest właścicielem danych, albo tylko je prezentuje. W drugim przypadku pamiętaj o spójnym sygnalizowaniu zmian."),
            exercise("Role w praktyce", "Utwórz QListView z modelem listy stringów i spraw, aby każdy element miał inny tooltip oraz ikonę. Nie zmieniaj widoku — dostarcz dane przez role w modelu.", "DisplayRole zwraca tekst", "ToolTipRole zwraca opis", "DecorationRole zwraca ikonę")
          ]),
          l("v4-02", "Własny QAbstractTableModel", 60, 60, "rowCount, columnCount, data, headerData i model, który nie kłamie.", [
            lead("Własny model tabeli to implementacja kilku metod, które widok wywołuje wielokrotnie. Najważniejsze są poprawność indeksów, spójność typów i szybkość — widok pyta o dane bardzo często."),
            p("Minimalny model tabeli dziedziczy po QAbstractTableModel i implementuje <code>rowCount</code>, <code>columnCount</code> oraz <code>data</code>. Nagłówki wymagają <code>headerData</code>, a edycja — <code>setData</code> i <code>flags</code>. Model powinien zwracać invalid QVariant dla ról, których nie obsługuje."),
            code("C++", "model listy zadań", `struct Zadanie {
    QString tytul;
    bool zrobione = false;
};

class ModelZadan : public QAbstractTableModel {
    Q_OBJECT
public:
    explicit ModelZadan(QObject *parent = nullptr)
        : QAbstractTableModel(parent) {}

    int rowCount(const QModelIndex &parent = {}) const override
    {
        return parent.isValid() ? 0 : m_zadania.size();
    }

    int columnCount(const QModelIndex &parent = {}) const override
    {
        return parent.isValid() ? 0 : 2;
    }

    QVariant data(const QModelIndex &index, int role) const override
    {
        if (!index.isValid() || index.row() >= m_zadania.size()) {
            return {};
        }
        const Zadanie &z = m_zadania.at(index.row());

        if (role == Qt::DisplayRole) {
            if (index.column() == 0) return z.tytul;
            if (index.column() == 1) return z.zrobione ? "Tak" : "Nie";
        }
        if (role == Qt::CheckStateRole && index.column() == 0) {
            return z.zrobione ? Qt::Checked : Qt::Unchecked;
        }
        if (role == Qt::TextAlignmentRole && index.column() == 1) {
            return Qt::AlignCenter;
        }
        return {};
    }

    QVariant headerData(int section, Qt::Orientation orientation,
                        int role) const override
    {
        if (role != Qt::DisplayRole) return {};
        if (orientation == Qt::Horizontal) {
            return section == 0 ? "Zadanie" : "Gotowe";
        }
        return section + 1;
    }

private:
    QVector<Zadanie> m_zadania;
};`),
            h("Wydajność jest częścią kontraktu"),
            p("Metoda <code>data()</code> jest wywoływana setki razy podczas przewijania i odświeżania. Nie wykonuj w niej zapytań do bazy, alokacji dużych obiektów ani kosztownego formatowania. Jeśli potrzebujesz cięższych obliczeń, przygotuj je wcześniej i trzymaj w modelu lub cache'u."),
            list(
              "Zwracaj lekkie QVariant i unikaj kopiowania dużych struktur.",
              "Nie używaj <code>index.row()</code> jako klucza biznesowego — to tylko pozycja.",
              "Sprawdzaj zakresy, zanim sięgniesz do wektora.",
              "Dla drzewa implementuj <code>index</code>, <code>parent</code> i poprawny rowCount dla rodzica."
            ),
            note("QAbstractTableModel a QAbstractListModel", "Model listy ma jedną kolumnę. Model tabeli ma wiele kolumn i nie obsługuje hierarchii. Drzewo wymaga QAbstractItemModel i implementacji index/parent, co jest znacznie bardziej złożone."),
            tip("Testuj model poza GUI", "Model to zwykły QObject. Możesz napisać dla niego test jednostkowy bez uruchamiania okna i sprawdzać role, edycję oraz sygnały. To najtańszy sposób złapania błędów indeksów."),
            warn("Jeśli rowCount zwraca inną wartość niż rzeczywisty rozmiar danych, widok prędzej czy później odwoła się do nieistniejącego wiersza. Zawsze utrzymuj te wartości spójne w jednym miejscu."),
            exercise("Model bez widoku", "Zaimplementuj model tabeli dla listy kontaktów (imię, e-mail). Sprawdź w konsoli wartości zwracane dla DisplayRole, EditRole i nieznanej roli. Następnie podłącz go do QTableView i porównaj nagłówki.", "rowCount i columnCount są spójne", "Nieznane role zwracają invalid QVariant", "Nagłówki mają sensowne nazwy")
          ])
        ]
      },
      {
        title: "Edycja i prezentacja",
        lessons: [
          l("v4-03", "Edycja, wstawianie i sygnały zmian", 55, 60, "setData, dataChanged, beginInsertRows i dyscyplina aktualizacji.", [
            lead("Widok nie odświeża się dlatego, że dane się zmieniły. Odświeża się dlatego, że model wyemitował odpowiedni sygnał. Brak sygnału oznacza interfejs, który wygląda na zamrożony, a nadmiar sygnałów — migotanie i spadek wydajności."),
            p("Każda zmiana struktury ma swój początek i koniec. Wstawianie wierszy wymaga <code>beginInsertRows</code> przed modyfikacją i <code>endInsertRows</code> po niej. Usuwanie działa analogicznie. Zmiana zawartości istniejącej komórki wymaga <code>dataChanged</code> z zakresem indeksów i listą ról."),
            code("C++", "edycja i wstawianie", `bool ModelZadan::setData(const QModelIndex &index,
                               const QVariant &value, int role)
{
    if (!index.isValid() || index.row() >= m_zadania.size()) {
        return false;
    }
    Zadanie &z = m_zadania[index.row()];

    if (role == Qt::EditRole && index.column() == 0) {
        const QString nowy = value.toString().trimmed();
        if (nowy.isEmpty() || nowy == z.tytul) {
            return false;
        }
        z.tytul = nowy;
        emit dataChanged(index, index, { Qt::DisplayRole, Qt::EditRole });
        return true;
    }

    if (role == Qt::CheckStateRole && index.column() == 0) {
        const bool nowe = value.toInt() == Qt::Checked;
        if (nowe == z.zrobione) return false;
        z.zrobione = nowe;
        const QModelIndex prawa = this->index(index.row(), 1);
        emit dataChanged(index, prawa,
                         { Qt::CheckStateRole, Qt::DisplayRole });
        return true;
    }
    return false;
}

void ModelZadan::dodaj(const Zadanie &z)
{
    const int wiersz = m_zadania.size();
    beginInsertRows({}, wiersz, wiersz);
    m_zadania.append(z);
    endInsertRows();
}`),
            h("Granularność ma znaczenie"),
            p("Sygnał <code>dataChanged</code> może obejmować cały model albo jeden wiersz. Przy dużych zbiorach aktualizuj tylko zmieniony zakres. <code>beginResetModel</code> i <code>endResetModel</code> są wygodne, ale resetują rozwinięcia drzewa, zaznaczenie i przewinięcie — używaj ich tylko przy naprawdę globalnej zmianie."),
            list(
              "<strong>dataChanged</strong> — zmiana zawartości bez zmiany liczby wierszy.",
              "<strong>begin/endInsertRows</strong> — dodanie wierszy.",
              "<strong>begin/endRemoveRows</strong> — usunięcie wierszy.",
              "<strong>begin/endResetModel</strong> — całkowita wymiana danych.",
              "<strong>layoutChanged</strong> — zmiana kolejności przy zachowaniu tożsamości elementów."
            ),
            note("flags() decyduje o edycji", "Widok sprawdza Qt::ItemIsEditable w flags(). Jeśli model nie zwróci tej flagi, edytor się nie otworzy — nawet gdy setData jest poprawnie zaimplementowane."),
            tip("Najpierw waliduj, potem emituj", "Jeśli nowa wartość jest taka sama, zwróć false i nie emituj sygnału. Oszczędzasz odświeżenia i unikasz pętli, gdy edytor lub binding reaguje na zmianę."),
            warn("Modyfikacja danych bez begin/end przy zmianie struktury psuje wewnętrzne indeksy widoku. Objawia się to crashem, pustymi wierszami albo zaznaczeniem przeskakującym w losowe miejsce."),
            exercise("CRUD w modelu", "Dodaj do modelu operacje dodawania, usuwania i edycji zadania. Podłącz przyciski do tych operacji i sprawdź, że widok aktualizuje się bez resetowania całego modelu. Zanotuj, które sygnały zostały wyemitowane.", "Każda operacja ma poprawne begin/end", "Edycja nie resetuje zaznaczenia", "Usunięcie nie pozostawia wiszącego indeksu")
          ]),
          l("v4-04", "Proxy, delegaty i filtry", 60, 60, "QSortFilterProxyModel i QStyledItemDelegate w praktyce.", [
            lead("Model przechowuje dane, ale użytkownik potrzebuje filtrowania, sortowania i czytelnej prezentacji. Do tego służą modele pośredniczące i delegaty. Nie zaśmiecaj nimi modelu bazowego."),
            p("<code>QSortFilterProxyModel</code> opakowuje inny model i udostępnia widokowi przefiltrowaną oraz posortowaną wersję. Widok widzi indeksy proxy, a proxy tłumaczy je na indeksy źródłowe. Dzięki temu model bazowy pozostaje prosty, a logika wyszukiwania jest w jednym miejscu."),
            code("C++", "filtr i sortowanie", `auto *zrodlo = new ModelZadan(this);
auto *proxy = new QSortFilterProxyModel(this);
proxy->setSourceModel(zrodlo);
proxy->setFilterCaseSensitivity(Qt::CaseInsensitive);
proxy->setFilterKeyColumn(0);
proxy->setSortRole(Qt::DisplayRole);

auto *widok = new QTableView(this);
widok->setModel(proxy);
widok->setSortingEnabled(true);

connect(poleSzukania, &QLineEdit::textChanged,
        proxy, &QSortFilterProxyModel::setFilterFixedString);

// Widok pokazuje indeksy proxy. Aby dotrzeć do danych źródłowych:
// QModelIndex zrodlowy = proxy->mapToSource(proxyIndex);`),
            h("Własny filtr"),
            p("Gdy filtr ma zależeć od wielu kolumn lub logiki biznesowej, dziedzicz po QSortFilterProxyModel i nadpisz <code>filterAcceptsRow</code>. Pamiętaj, że metoda jest wywoływana dla każdego wiersza, więc powinna być szybka i wolna od efektów ubocznych."),
            code("C++", "filtr po wielu polach", `class FiltrZadan : public QSortFilterProxyModel {
public:
    void ustawFraze(const QString &fraza)
    {
        m_fraza = fraza.trimmed();
        invalidateFilter();
    }

protected:
    bool filterAcceptsRow(int row, const QModelIndex &parent) const override
    {
        if (m_fraza.isEmpty()) return true;
        const QModelIndex index = sourceModel()->index(row, 0, parent);
        const QString tytul =
            sourceModel()->data(index, Qt::DisplayRole).toString();
        const QString stan =
            sourceModel()->data(index, Qt::CheckStateRole).toInt() == Qt::Checked
                ? "zrobione" : "nowe";
        return tytul.contains(m_fraza, Qt::CaseInsensitive)
            || stan.contains(m_fraza, Qt::CaseInsensitive);
    }

private:
    QString m_fraza;
};`),
            h("Delegat: rysowanie i edycja"),
            p("Delegat odpowiada za wygląd komórki i edytor. Domyślny QStyledItemDelegate wystarcza w większości przypadków. Własny przydaje się, gdy chcesz pasków postępu, gwiazdek, kolorowych etykiet albo edytora innego niż pole tekstowe."),
            code("C++", "delegat z paskiem postępu", `class DelegatPostepu : public QStyledItemDelegate {
public:
    using QStyledItemDelegate::QStyledItemDelegate;

    void paint(QPainter *painter, const QStyleOptionViewItem &option,
               const QModelIndex &index) const override
    {
        if (index.column() != 2) {
            QStyledItemDelegate::paint(painter, option, index);
            return;
        }
        const int procent = index.data(Qt::UserRole).toInt();
        QStyleOptionProgressBar bar;
        bar.rect = option.rect.adjusted(4, 4, -4, -4);
        bar.minimum = 0;
        bar.maximum = 100;
        bar.progress = procent;
        bar.text = QString::number(procent) + "%";
        bar.textVisible = true;
        QApplication::style()->drawControl(
            QStyle::CE_ProgressBar, &bar, painter);
    }
};`),
            note("Mapowanie indeksów", "Indeks z widoku należy do proxy. Jeśli chcesz wywołać metodę modelu źródłowego, użyj mapToSource. W drugą stronę działa mapFromSource. Mylenie przestrzeni indeksów to częsta przyczyna edycji nie tego wiersza."),
            tip("Delegat do prezentacji, nie do danych", "Delegat nie powinien zmieniać danych poza standardowym setModelData. Jeśli potrzebujesz logiki biznesowej, umieść ją w modelu lub kontrolerze i wywołaj przez API modelu."),
            warn("Sortowanie w widoku bez ustawienia sortRole może sortować tekst zamiast wartości. Dla liczb i dat ustaw rolę, która zwraca właściwy typ, albo nadpisz lessThan w proxy."),
            exercise("Tabela z filtrem i paskiem", "Rozszerz model zadań o procent postępu i kolumnę termin. Dodaj filtr obejmujący tytuł i stan oraz delegata rysującego pasek postępu. Sprawdź sortowanie po terminie.", "Filtr działa na wielu kolumnach", "Pasek nie zmienia danych", "Sortowanie używa właściwego typu")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: model/view",
      questions: [
        { q: "Czym jest QModelIndex?", options: ["Wskaźnikiem do widgetu", "Lekkim adresem komórki w modelu", "Kopią całego wiersza", "Delegatem rysującym komórkę"], answer: 1, explain: "QModelIndex opisuje wiersz, kolumnę i model. Jest tymczasowy i lekki, nie przechowuje danych." },
        { q: "Co musi wyemitować model przy dodaniu wiersza?", options: ["Tylko dataChanged", "beginInsertRows przed zmianą i endInsertRows po niej", "layoutChanged", "Nic — widok sam wykryje zmianę"], answer: 1, explain: "Widok musi wiedzieć o zmianie struktury. Para begin/endInsertRows informuje go o zakresie i pozwala zachować spójność." },
        { q: "Do czego służy QSortFilterProxyModel?", options: ["Do zapisu danych w bazie", "Do filtrowania i sortowania innego modelu bez jego modyfikacji", "Do rysowania komórek", "Do tworzenia wątków"], answer: 1, explain: "Proxy opakowuje model źródłowy i udostępnia widokowi przefiltrowaną oraz posortowaną warstwę." },
        { q: "Który sygnał jest właściwy dla zmiany tekstu w istniejącej komórce?", options: ["beginResetModel", "dataChanged z zakresem indeksów", "rowsInserted", "modelAboutToBeReset"], answer: 1, explain: "dataChanged informuje o zmianie zawartości istniejących komórek bez zmiany struktury modelu." }
      ]
    }
  });
})();
