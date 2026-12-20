/* SIGNAL — kurs 04: Model/View */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "modele",
    title: b("Model/View", "Model/View"),
    subtitle: b("Dane, widok i delegat — architektura list, tabel i drzew bez kopiowania stanu.", "Data, view and delegate — the architecture of lists, tables and trees without copying state."),
    level: "Średni",
    hours: 3,
    palette: ["#0e7490", "#14b8a6"],
    motif: "table",
    icon: "layers",
    description: b(
      "Model/view od podstaw: QModelIndex, role, własny model tabeli, edycja z zachowaniem spójności, sortowanie przez proxy i delegaty rysujące komórki. Kurs pokazuje, dlaczego modele są szybsze i czystsze niż ręczne wypełnianie widoków.",
      "Model/view from the ground up: QModelIndex, roles, a custom table model, editing that keeps data consistent, sorting through a proxy and delegates that draw cells. The course shows why models are faster and cleaner than populating views by hand."
    ),
    outcomes: [
      b("Rozumiesz podział odpowiedzialności modelu, widoku i delegata.", "You understand the split of responsibilities between model, view and delegate."),
      b("Piszesz własny model tabeli z poprawnymi sygnałami zmian.", "You write a custom table model with correct change signals."),
      b("Filtrujesz, sortujesz i rysujesz dane przez proxy oraz delegaty.", "You filter, sort and render data through proxies and delegates.")
    ],
    modules: [
      {
        title: b("Fundament architektury", "Architecture foundations"),
        lessons: [
          l("v4-01", b("Model, widok i QModelIndex", "Model, view and QModelIndex"), 50, 60,
            b("Dlaczego widok nie przechowuje danych i czym są role.", "Why the view does not store data and what roles are."), [
              lead(b(
                "W Qt dane i ich prezentacja są rozdzielone. Model odpowiada na pytania o strukturę i zawartość, widok decyduje, jak je pokazać, a delegat odpowiada za rysowanie i edycję pojedynczej komórki.",
                "In Qt, data and its presentation are separated. The model answers questions about structure and content, the view decides how to display them, and the delegate handles drawing and editing a single cell."
              )),
              p(b(
                "To rozdzielenie ma wymierne korzyści. Ten sam model może obsługiwać QListView, QTableView i QTreeView. Widok nie kopiuje danych, tylko pyta model o to, co akurat wyświetla. Przy dużych zbiorach widok pobiera tylko widoczne elementy, a filtrowanie i sortowanie mogą działać w warstwie proxy.",
                "This separation has tangible benefits. The same model can serve QListView, QTableView and QTreeView. The view does not copy data; it asks the model for what it is currently displaying. With large data sets, the view fetches only visible items, and filtering and sorting can happen in a proxy layer."
              )),
              h(b("QModelIndex: adres komórki", "QModelIndex: a cell's address")),
              p(b(
                "Indeks opisuje pozycję w modelu: wiersz, kolumnę i wskaźnik do modelu. Jest lekki i tymczasowy — po zmianie struktury modelu może stać się nieaktualny. Dlatego nie przechowuj indeksów długoterminowo; używaj <code>QPersistentModelIndex</code>, jeśli naprawdę musisz śledzić pozycję.",
                "An index describes a position in the model: row, column and a pointer to the model. It is lightweight and temporary — after the model's structure changes it may become stale. That is why you should not store indices long-term; use <code>QPersistentModelIndex</code> if you really need to track a position."
              )),
              code("C++", b("QStringListModel i role", "QStringListModel and roles"), `auto *model = new QStringListModel({"Projekt A", "Projekt B"}, this);
auto *widok = new QListView(this);
widok->setModel(model);

// Widok pyta model o dane dla roli DisplayRole.
// Model może zwrócić inne dane dla ToolTipRole, DecorationRole,
// EditRole czy własnych ról zdefiniowanych przez aplikację.

connect(widok, &QListView::clicked, this, [model](const QModelIndex &index) {
    qInfo() << "Wybrano:" << model->data(index, Qt::DisplayRole).toString();
});`),
              h(b("Role: wiele twarzy jednej komórki", "Roles: many faces of one cell")),
              list(
                b("<strong>Qt::DisplayRole</strong> — tekst widoczny w komórce.", "<strong>Qt::DisplayRole</strong> — the text shown in the cell."),
                b("<strong>Qt::DecorationRole</strong> — ikona lub kolor obok tekstu.", "<strong>Qt::DecorationRole</strong> — an icon or colour next to the text."),
                b("<strong>Qt::ToolTipRole</strong> — podpowiedź po najechaniu.", "<strong>Qt::ToolTipRole</strong> — the tooltip shown on hover."),
                b("<strong>Qt::EditRole</strong> — wartość używana przy edycji; może różnić się od wyświetlanej.", "<strong>Qt::EditRole</strong> — the value used for editing; it may differ from the displayed one."),
                b("<strong>Qt::CheckStateRole</strong> — stan checkboxa w komórce.", "<strong>Qt::CheckStateRole</strong> — the cell's checkbox state."),
                b("<strong>Qt::UserRole</strong> — początek własnych ról aplikacji.", "<strong>Qt::UserRole</strong> — the start of custom application roles.")
              ),
              note(b("Widok nie wie, czym są dane", "The view does not know what the data is"), b(
                "QTableView nie zna typu Twojego rekordu. Otrzymuje QVariant i role. To pozwala używać tego samego widoku dla zupełnie różnych modeli, ale wymaga dyscypliny w zwracaniu spójnych typów.",
                "QTableView does not know your record type. It receives QVariant and roles. This lets the same view work with completely different models, but it requires discipline in returning consistent types."
              )),
              tip(b("Zacznij od gotowego modelu", "Start with a built-in model"), b(
                "QStringListModel, QStandardItemModel i QFileSystemModel świetnie nadają się do prototypów oraz prostych przypadków. Własny model pisz wtedy, gdy masz już konkretny typ danych i chcesz uniknąć duplikowania stanu.",
                "QStringListModel, QStandardItemModel and QFileSystemModel are great for prototypes and simple cases. Write a custom model when you already have a concrete data type and want to avoid duplicating state."
              )),
              warn(b(
                "Mieszanie QStandardItemModel z własną listą rekordów prowadzi do dwóch źródeł prawdy. Zdecyduj: albo model jest właścicielem danych, albo tylko je prezentuje. W drugim przypadku pamiętaj o spójnym sygnalizowaniu zmian.",
                "Mixing QStandardItemModel with your own list of records leads to two sources of truth. Decide: either the model owns the data or it only presents it. In the second case, remember to signal changes consistently."
              )),
              exercise(b("Role w praktyce", "Roles in practice"), b(
                "Utwórz QListView z modelem listy stringów i spraw, aby każdy element miał inny tooltip oraz ikonę. Nie zmieniaj widoku — dostarcz dane przez role w modelu.",
                "Create a QListView with a string list model and make every item have a different tooltip and icon. Do not change the view — supply the data through roles in the model."
              ),
                b("DisplayRole zwraca tekst", "DisplayRole returns text"),
                b("ToolTipRole zwraca opis", "ToolTipRole returns a description"),
                b("DecorationRole zwraca ikonę", "DecorationRole returns an icon"))
            ]),
          l("v4-02", b("Własny QAbstractTableModel", "A custom QAbstractTableModel"), 60, 60,
            b("rowCount, columnCount, data, headerData i model, który nie kłamie.", "rowCount, columnCount, data, headerData and a model that does not lie."), [
              lead(b(
                "Własny model tabeli to implementacja kilku metod, które widok wywołuje wielokrotnie. Najważniejsze są poprawność indeksów, spójność typów i szybkość — widok pyta o dane bardzo często.",
                "A custom table model is an implementation of a few methods that the view calls repeatedly. The most important things are index validity, type consistency and speed — the view asks for data very often."
              )),
              p(b(
                "Minimalny model tabeli dziedziczy po QAbstractTableModel i implementuje <code>rowCount</code>, <code>columnCount</code> oraz <code>data</code>. Nagłówki wymagają <code>headerData</code>, a edycja — <code>setData</code> i <code>flags</code>. Model powinien zwracać invalid QVariant dla ról, których nie obsługuje.",
                "A minimal table model inherits from QAbstractTableModel and implements <code>rowCount</code>, <code>columnCount</code> and <code>data</code>. Headers require <code>headerData</code>, and editing requires <code>setData</code> and <code>flags</code>. The model should return an invalid QVariant for roles it does not handle."
              )),
              code("C++", b("model listy zadań", "task list model"), `struct Zadanie {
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
              h(b("Wydajność jest częścią kontraktu", "Performance is part of the contract")),
              p(b(
                "Metoda <code>data()</code> jest wywoływana setki razy podczas przewijania i odświeżania. Nie wykonuj w niej zapytań do bazy, alokacji dużych obiektów ani kosztownego formatowania. Jeśli potrzebujesz cięższych obliczeń, przygotuj je wcześniej i trzymaj w modelu lub cache'u.",
                "The <code>data()</code> method is called hundreds of times while scrolling and refreshing. Do not run database queries, allocate large objects or perform expensive formatting inside it. If you need heavier computation, prepare it beforehand and keep it in the model or a cache."
              )),
              list(
                b("Zwracaj lekkie QVariant i unikaj kopiowania dużych struktur.", "Return lightweight QVariants and avoid copying large structures."),
                b("Nie używaj <code>index.row()</code> jako klucza biznesowego — to tylko pozycja.", "Do not use <code>index.row()</code> as a business key — it is just a position."),
                b("Sprawdzaj zakresy, zanim sięgniesz do wektora.", "Check bounds before accessing the vector."),
                b("Dla drzewa implementuj <code>index</code>, <code>parent</code> i poprawny rowCount dla rodzica.", "For a tree, implement <code>index</code>, <code>parent</code> and a correct rowCount for the parent.")
              ),
              note(b("QAbstractTableModel a QAbstractListModel", "QAbstractTableModel vs QAbstractListModel"), b(
                "Model listy ma jedną kolumnę. Model tabeli ma wiele kolumn i nie obsługuje hierarchii. Drzewo wymaga QAbstractItemModel i implementacji index/parent, co jest znacznie bardziej złożone.",
                "A list model has a single column. A table model has multiple columns and does not support hierarchy. A tree requires QAbstractItemModel and an index/parent implementation, which is considerably more complex."
              )),
              tip(b("Testuj model poza GUI", "Test the model outside the GUI"), b(
                "Model to zwykły QObject. Możesz napisać dla niego test jednostkowy bez uruchamiania okna i sprawdzać role, edycję oraz sygnały. To najtańszy sposób złapania błędów indeksów.",
                "A model is a plain QObject. You can write a unit test for it without opening a window and check roles, editing and signals. That is the cheapest way to catch index bugs."
              )),
              warn(b(
                "Jeśli rowCount zwraca inną wartość niż rzeczywisty rozmiar danych, widok prędzej czy później odwoła się do nieistniejącego wiersza. Zawsze utrzymuj te wartości spójne w jednym miejscu.",
                "If rowCount returns a different value than the actual data size, the view will sooner or later access a non-existent row. Always keep these values consistent in one place."
              )),
              exercise(b("Model bez widoku", "Model without a view"), b(
                "Zaimplementuj model tabeli dla listy kontaktów (imię, e-mail). Sprawdź w konsoli wartości zwracane dla DisplayRole, EditRole i nieznanej roli. Następnie podłącz go do QTableView i porównaj nagłówki.",
                "Implement a table model for a contact list (name, e-mail). Check in the console the values returned for DisplayRole, EditRole and an unknown role. Then connect it to a QTableView and compare the headers."
              ),
                b("rowCount i columnCount są spójne", "rowCount and columnCount are consistent"),
                b("Nieznane role zwracają invalid QVariant", "Unknown roles return an invalid QVariant"),
                b("Nagłówki mają sensowne nazwy", "Headers have sensible names"))
            ])
        ]
      },
      {
        title: b("Edycja i prezentacja", "Editing and presentation"),
        lessons: [
          l("v4-03", b("Edycja, wstawianie i sygnały zmian", "Editing, insertion and change signals"), 55, 60,
            b("setData, dataChanged, beginInsertRows i dyscyplina aktualizacji.", "setData, dataChanged, beginInsertRows and update discipline."), [
              lead(b(
                "Widok nie odświeża się dlatego, że dane się zmieniły. Odświeża się dlatego, że model wyemitował odpowiedni sygnał. Brak sygnału oznacza interfejs, który wygląda na zamrożony, a nadmiar sygnałów — migotanie i spadek wydajności.",
                "The view does not refresh because the data changed. It refreshes because the model emitted the right signal. A missing signal means an interface that looks frozen, while too many signals mean flicker and reduced performance."
              )),
              p(b(
                "Każda zmiana struktury ma swój początek i koniec. Wstawianie wierszy wymaga <code>beginInsertRows</code> przed modyfikacją i <code>endInsertRows</code> po niej. Usuwanie działa analogicznie. Zmiana zawartości istniejącej komórki wymaga <code>dataChanged</code> z zakresem indeksów i listą ról.",
                "Every structural change has a beginning and an end. Inserting rows requires <code>beginInsertRows</code> before the modification and <code>endInsertRows</code> after it. Removal works analogously. Changing the content of an existing cell requires <code>dataChanged</code> with an index range and a list of roles."
              )),
              code("C++", b("edycja i wstawianie", "editing and insertion"), `bool ModelZadan::setData(const QModelIndex &index,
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
              h(b("Granularność ma znaczenie", "Granularity matters")),
              p(b(
                "Sygnał <code>dataChanged</code> może obejmować cały model albo jeden wiersz. Przy dużych zbiorach aktualizuj tylko zmieniony zakres. <code>beginResetModel</code> i <code>endResetModel</code> są wygodne, ale resetują rozwinięcia drzewa, zaznaczenie i przewinięcie — używaj ich tylko przy naprawdę globalnej zmianie.",
                "The <code>dataChanged</code> signal can cover the whole model or a single row. With large data sets, update only the changed range. <code>beginResetModel</code> and <code>endResetModel</code> are convenient, but they reset tree expansions, selection and scrolling — use them only for a truly global change."
              )),
              list(
                b("<strong>dataChanged</strong> — zmiana zawartości bez zmiany liczby wierszy.", "<strong>dataChanged</strong> — content change without changing the number of rows."),
                b("<strong>begin/endInsertRows</strong> — dodanie wierszy.", "<strong>begin/endInsertRows</strong> — adding rows."),
                b("<strong>begin/endRemoveRows</strong> — usunięcie wierszy.", "<strong>begin/endRemoveRows</strong> — removing rows."),
                b("<strong>begin/endResetModel</strong> — całkowita wymiana danych.", "<strong>begin/endResetModel</strong> — replacing all data."),
                b("<strong>layoutChanged</strong> — zmiana kolejności przy zachowaniu tożsamości elementów.", "<strong>layoutChanged</strong> — reordering while preserving item identity.")
              ),
              note(b("flags() decyduje o edycji", "flags() decides whether editing is allowed"), b(
                "Widok sprawdza Qt::ItemIsEditable w flags(). Jeśli model nie zwróci tej flagi, edytor się nie otworzy — nawet gdy setData jest poprawnie zaimplementowane.",
                "The view checks Qt::ItemIsEditable in flags(). If the model does not return that flag, the editor will not open — even when setData is implemented correctly."
              )),
              tip(b("Najpierw waliduj, potem emituj", "Validate first, emit later"), b(
                "Jeśli nowa wartość jest taka sama, zwróć false i nie emituj sygnału. Oszczędzasz odświeżenia i unikasz pętli, gdy edytor lub binding reaguje na zmianę.",
                "If the new value is the same, return false and do not emit the signal. You save repaints and avoid loops when an editor or binding reacts to the change."
              )),
              warn(b(
                "Modyfikacja danych bez begin/end przy zmianie struktury psuje wewnętrzne indeksy widoku. Objawia się to crashem, pustymi wierszami albo zaznaczeniem przeskakującym w losowe miejsce.",
                "Modifying data without begin/end when the structure changes corrupts the view's internal indices. It manifests as crashes, empty rows or selection jumping to a random place."
              )),
              exercise(b("CRUD w modelu", "CRUD in the model"), b(
                "Dodaj do modelu operacje dodawania, usuwania i edycji zadania. Podłącz przyciski do tych operacji i sprawdź, że widok aktualizuje się bez resetowania całego modelu. Zanotuj, które sygnały zostały wyemitowane.",
                "Add operations for adding, removing and editing a task to the model. Connect buttons to these operations and verify that the view updates without resetting the whole model. Note which signals were emitted."
              ),
                b("Każda operacja ma poprawne begin/end", "Every operation has correct begin/end calls"),
                b("Edycja nie resetuje zaznaczenia", "Editing does not reset the selection"),
                b("Usunięcie nie pozostawia wiszącego indeksu", "Removal does not leave a dangling index"))
            ]),
          l("v4-04", b("Proxy, delegaty i filtry", "Proxies, delegates and filters"), 60, 60,
            b("QSortFilterProxyModel i QStyledItemDelegate w praktyce.", "QSortFilterProxyModel and QStyledItemDelegate in practice."), [
              lead(b(
                "Model przechowuje dane, ale użytkownik potrzebuje filtrowania, sortowania i czytelnej prezentacji. Do tego służą modele pośredniczące i delegaty. Nie zaśmiecaj nimi modelu bazowego.",
                "The model stores data, but the user needs filtering, sorting and clear presentation. Proxy models and delegates are there for that. Do not clutter the base model with them."
              )),
              p(b(
                "<code>QSortFilterProxyModel</code> opakowuje inny model i udostępnia widokowi przefiltrowaną oraz posortowaną wersję. Widok widzi indeksy proxy, a proxy tłumaczy je na indeksy źródłowe. Dzięki temu model bazowy pozostaje prosty, a logika wyszukiwania jest w jednym miejscu.",
                "<code>QSortFilterProxyModel</code> wraps another model and provides the view with a filtered and sorted version. The view sees proxy indices, and the proxy maps them to source indices. This keeps the base model simple and puts search logic in one place."
              )),
              code("C++", b("filtr i sortowanie", "filter and sorting"), `auto *zrodlo = new ModelZadan(this);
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
              h(b("Własny filtr", "A custom filter")),
              p(b(
                "Gdy filtr ma zależeć od wielu kolumn lub logiki biznesowej, dziedzicz po QSortFilterProxyModel i nadpisz <code>filterAcceptsRow</code>. Pamiętaj, że metoda jest wywoływana dla każdego wiersza, więc powinna być szybka i wolna od efektów ubocznych.",
                "When the filter needs to depend on multiple columns or business logic, inherit from QSortFilterProxyModel and override <code>filterAcceptsRow</code>. Remember that the method is called for every row, so it should be fast and free of side effects."
              )),
              code("C++", b("filtr po wielu polach", "filter across multiple fields"), `class FiltrZadan : public QSortFilterProxyModel {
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
              h(b("Delegat: rysowanie i edycja", "Delegate: drawing and editing")),
              p(b(
                "Delegat odpowiada za wygląd komórki i edytor. Domyślny QStyledItemDelegate wystarcza w większości przypadków. Własny przydaje się, gdy chcesz pasków postępu, gwiazdek, kolorowych etykiet albo edytora innego niż pole tekstowe.",
                "The delegate is responsible for the cell's appearance and editor. The default QStyledItemDelegate is enough in most cases. A custom one is useful when you want progress bars, stars, coloured labels or an editor other than a text field."
              )),
              code("C++", b("delegat z paskiem postępu", "delegate with a progress bar"), `class DelegatPostepu : public QStyledItemDelegate {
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
              note(b("Mapowanie indeksów", "Mapping indices"), b(
                "Indeks z widoku należy do proxy. Jeśli chcesz wywołać metodę modelu źródłowego, użyj mapToSource. W drugą stronę działa mapFromSource. Mylenie przestrzeni indeksów to częsta przyczyna edycji nie tego wiersza.",
                "An index from the view belongs to the proxy. If you want to call a method of the source model, use mapToSource. The other direction uses mapFromSource. Mixing up index spaces is a common cause of editing the wrong row."
              )),
              tip(b("Delegat do prezentacji, nie do danych", "Delegate for presentation, not data"), b(
                "Delegat nie powinien zmieniać danych poza standardowym setModelData. Jeśli potrzebujesz logiki biznesowej, umieść ją w modelu lub kontrolerze i wywołaj przez API modelu.",
                "A delegate should not modify data outside the standard setModelData. If you need business logic, put it in the model or controller and call it through the model's API."
              )),
              warn(b(
                "Sortowanie w widoku bez ustawienia sortRole może sortować tekst zamiast wartości. Dla liczb i dat ustaw rolę, która zwraca właściwy typ, albo nadpisz lessThan w proxy.",
                "Sorting in a view without setting sortRole may sort text instead of values. For numbers and dates, set a role that returns the proper type or override lessThan in the proxy."
              )),
              exercise(b("Tabela z filtrem i paskiem", "Table with a filter and a progress bar"), b(
                "Rozszerz model zadań o procent postępu i kolumnę termin. Dodaj filtr obejmujący tytuł i stan oraz delegata rysującego pasek postępu. Sprawdź sortowanie po terminie.",
                "Extend the task model with a progress percentage and a due-date column. Add a filter covering the title and status and a delegate that draws a progress bar. Check sorting by due date."
              ),
                b("Filtr działa na wielu kolumnach", "The filter works across multiple columns"),
                b("Pasek nie zmienia danych", "The progress bar does not change the data"),
                b("Sortowanie używa właściwego typu", "Sorting uses the proper type"))
            ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: model/view", "Knowledge check: model/view"),
      questions: [
        { q: b("Czym jest QModelIndex?", "What is QModelIndex?"), options: [b("Wskaźnikiem do widgetu", "A pointer to a widget"), b("Lekkim adresem komórki w modelu", "A lightweight address of a cell in the model"), b("Kopią całego wiersza", "A copy of an entire row"), b("Delegatem rysującym komórkę", "A delegate drawing the cell")], answer: 1, explain: b("QModelIndex opisuje wiersz, kolumnę i model. Jest tymczasowy i lekki, nie przechowuje danych.", "QModelIndex describes a row, a column and a model. It is temporary and lightweight; it does not store data.") },
        { q: b("Co musi wyemitować model przy dodaniu wiersza?", "What must the model emit when adding a row?"), options: [b("Tylko dataChanged", "Only dataChanged"), b("beginInsertRows przed zmianą i endInsertRows po niej", "beginInsertRows before the change and endInsertRows after it"), b("layoutChanged", "layoutChanged"), b("Nic — widok sam wykryje zmianę", "Nothing — the view detects the change by itself")], answer: 1, explain: b("Widok musi wiedzieć o zmianie struktury. Para begin/endInsertRows informuje go o zakresie i pozwala zachować spójność.", "The view must know about the structural change. The begin/endInsertRows pair tells it the range and keeps everything consistent.") },
        { q: b("Do czego służy QSortFilterProxyModel?", "What is QSortFilterProxyModel used for?"), options: [b("Do zapisu danych w bazie", "Saving data to a database"), b("Do filtrowania i sortowania innego modelu bez jego modyfikacji", "Filtering and sorting another model without modifying it"), b("Do rysowania komórek", "Drawing cells"), b("Do tworzenia wątków", "Creating threads")], answer: 1, explain: b("Proxy opakowuje model źródłowy i udostępnia widokowi przefiltrowaną oraz posortowaną warstwę.", "The proxy wraps the source model and provides the view with a filtered and sorted layer.") },
        { q: b("Który sygnał jest właściwy dla zmiany tekstu w istniejącej komórce?", "Which signal is appropriate for changing the text in an existing cell?"), options: [b("beginResetModel", "beginResetModel"), b("dataChanged z zakresem indeksów", "dataChanged with an index range"), b("rowsInserted", "rowsInserted"), b("modelAboutToBeReset", "modelAboutToBeReset")], answer: 1, explain: b("dataChanged informuje o zmianie zawartości istniejących komórek bez zmiany struktury modelu.", "dataChanged reports a content change in existing cells without changing the model's structure.") }
      ]
    }
  });
})();
