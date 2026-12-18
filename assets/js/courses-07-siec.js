/* SIGNAL — kurs 07: Sieć, pliki i dane */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "siec",
    title: "Sieć, pliki i dane",
    subtitle: "QIODevice, JSON, QSettings, HTTP i gniazda w praktyce aplikacji Qt.",
    level: "Średni",
    hours: 4,
    palette: ["#0284c7", "#06b6d4"],
    motif: "network",
    icon: "compass",
    description: "Praca z danymi poza interfejsem: bezpieczny zapis plików, serializacja JSON, ustawienia użytkownika, asynchroniczny HTTP i gniazda TCP. Kurs pokazuje, jak projektować I/O, które nie blokuje GUI i nie gubi danych.",
    outcomes: [
      "Czytasz i zapisujesz pliki bezpiecznie oraz używasz zasobów Qt.",
      "Serializujesz dane do JSON i zarządzasz konfiguracją przez QSettings.",
      "Budujesz asynchroniczną komunikację HTTP i TCP z obsługą błędów."
    ],
    modules: [
      {
        title: "Pliki i konfiguracja",
        lessons: [
          l("v7-01", "QIODevice, pliki i zasoby", 55, 60, "QFile, QSaveFile, strumienie i dane wkompilowane w aplikację.", [
            lead("W Qt prawie wszystko, co czyta lub pisze dane, jest QIODevice: plik, gniazdo, bufor, proces, zasób. Wspólny interfejs pozwala pisać kod niezależny od źródła danych i składać strumienie warstwowo."),
            p("QFile reprezentuje plik na dysku. QTextStream czyta i pisze tekst z kodowaniem, a QDataStream — dane binarne w kontrolowanym formacie. QBuffer pozwala traktować tablicę bajtów jak urządzenie, co bywa przydatne w testach i serializacji. QProcess również jest QIODevice, więc można czytać jego wyjście w ten sam sposób."),
            code("C++", "odczyt i zapis tekstu", `QFile plik("notatki.txt");
if (!plik.open(QIODevice::ReadOnly | QIODevice::Text)) {
    qWarning() << "Nie można otworzyć:" << plik.errorString();
    return;
}

QTextStream wejscie(&plik);
wejscie.setEncoding(QStringConverter::Utf8);
const QString tresc = wejscie.readAll();

QSaveFile wyjscie("notatki.txt");
if (!wyjscie.open(QIODevice::WriteOnly | QIODevice::Text)) {
    return;
}

QTextStream strumien(&wyjscie);
strumien.setEncoding(QStringConverter::Utf8);
strumien << tresc << "\\nNowa linia";
if (!wyjscie.commit()) {
    qWarning() << "Zapis nie powiódł się";
}`),
            h("QSaveFile zamiast QFile do zapisu"),
            p("Zapis bezpośrednio do pliku jest niebezpieczny: awaria w połowie operacji zostawia uszkodzoną zawartość. <code>QSaveFile</code> pisze do pliku tymczasowego, a po wywołaniu <code>commit()</code> atomowo zastępuje oryginał. To prosty sposób na ochronę danych użytkownika."),
            h("Zasoby wkompilowane"),
            p("Qt Resource System pozwala dołączyć pliki do aplikacji. Zasoby są dostępne pod ścieżką zaczynającą się od dwukropka, np. <code>:/icons/save.svg</code>. W Qt 6 zasoby dodaje się przez CMake, bez ręcznego pliku .qrc w prostych przypadkach."),
            code("CMake", "zasoby w CMake", `qt_add_resources(app "obrazy"
    PREFIX "/"
    FILES
        assets/logo.svg
        assets/ikona.png
)

# W kodzie: QIcon(":/assets/logo.svg")`),
            list(
              "<strong>QFileInfo</strong> — metadane: rozmiar, czas, rozszerzenie, ścieżka absolutna.",
              "<strong>QDir</strong> — listowanie, tworzenie katalogów, ścieżki względne.",
              "<strong>QStandardPaths</strong> — właściwe katalogi na dane, konfigurację i cache.",
              "<strong>QTemporaryFile</strong> — bezpieczny plik tymczasowy usuwany automatycznie."
            ),
            note("Ścieżki zapisuj przez QStandardPaths", "Nie zakładaj, że katalog aplikacji jest zapisywalny. Na Windows dane użytkownika trafiają do AppData, na macOS do Library, na Linuksie do XDG. QStandardPaths::writableLocation zwraca właściwe miejsce."),
            tip("Ustaw kodowanie jawnie", "Domyślne kodowanie QTextStream może zależeć od ustawień systemowych. Ustaw UTF-8, jeśli format pliku ma być przenośny. W Qt 6 domyślnie jest to UTF-8, ale jawne ustawienie dokumentuje intencję."),
            warn("Nie zapisuj dużych plików w całości w pamięci, jeśli nie musisz. Strumieniuj dane porcjami i sprawdzaj stan urządzenia. Przy plikach o rozmiarze gigabajtów prosty readAll() może zakończyć aplikację brakiem pamięci."),
            exercise("Notatnik odporny na awarie", "Zaimplementuj zapis notatki przez QSaveFile oraz odczyt z obsługą błędów. Dodaj informację o błędzie w interfejsie. Następnie przerwij zapis w połowie (np. przez warunek w kodzie) i sprawdź, że oryginalny plik pozostaje nienaruszony.", "Błąd otwarcia jest raportowany", "commit() jest sprawdzany", "Oryginał nie ginie przy nieudanym zapisie")
          ]),
          l("v7-02", "JSON, QSettings i migracje", 55, 60, "Serializacja, walidacja i konfiguracja, która przetrwa aktualizację.", [
            lead("Aplikacja komunikuje się ze światem przez dane. JSON jest czytelny i elastyczny, ale wymaga walidacji. QSettings jest wygodny, ale ma własne zasady i ograniczenia. Oba mechanizmy trzeba projektować z myślą o przyszłych wersjach."),
            p("QJsonDocument reprezentuje dokument, QJsonObject — mapę kluczy, a QJsonArray — listę. Parsowanie zwraca dokument oraz błąd z pozycją. Zawsze sprawdzaj błąd: uszkodzony plik konfiguracyjny nie może wywołać wyjątku ani cichego wyzerowania stanu."),
            code("C++", "JSON z walidacją", `QFile plik(ścieżka);
if (!plik.open(QIODevice::ReadOnly)) return {};

QJsonParseError blad;
const QJsonDocument dokument = QJsonDocument::fromJson(plik.readAll(), &blad);
if (blad.error != QJsonParseError::NoError) {
    qWarning() << "Błąd JSON:" << blad.errorString()
               << "pozycja" << blad.offset;
    return {};
}
if (!dokument.isObject()) return {};

const QJsonObject root = dokument.object();
const QJsonArray projekty = root.value("projekty").toArray();

QVector<Projekt> wynik;
for (const QJsonValue &wartosc : projekty) {
    if (!wartosc.isObject()) continue;
    const QJsonObject obj = wartosc.toObject();
    const QString nazwa = obj.value("nazwa").toString();
    if (nazwa.isEmpty()) continue; // pomiń niepoprawny rekord
    wynik.append({ nazwa, obj.value("sciezka").toString() });
}`),
            h("QSettings"),
            p("QSettings przechowuje konfigurację w rejestrze Windows lub plikach INI/plist. Obsługuje grupy, tablice i wartości domyślne. Nie jest bazą danych i nie nadaje się do dużych struktur — do tego lepszy jest JSON lub SQLite. QSettings świetnie sprawdza się do preferencji: motyw, rozmiar okna, ostatnio otwarte pliki."),
            code("C++", "ustawienia z domyślnymi wartościami", `QSettings ustawienia("MojaFirma", "MojaAplikacja");

ustawienia.beginGroup("Okno");
const QSize rozmiar = ustawienia.value("rozmiar", QSize(900, 600)).toSize();
const QByteArray geometria = ustawienia.value("geometria").toByteArray();
ustawienia.endGroup();

// Zapis
ustawienia.beginGroup("Okno");
ustawienia.setValue("rozmiar", okno->size());
ustawienia.setValue("geometria", okno->saveGeometry());
ustawienia.endGroup();
ustawienia.sync(); // jawny zapis na dysk`),
            h("Migracje formatu"),
            p("Każdy zapisany format ma wersję. Umieść w dokumencie pole <code>version</code> i obsłuż starsze wersje przy odczycie. Migracja powinna być jednokierunkowa i idempotentna: uruchomienie jej dwa razy nie może zepsuć danych. Po migracji zapisz dokument w nowym formacie."),
            list(
              "Zawsze sprawdzaj typ wartości JSON, zanim rzutujesz.",
              "Nie zakładaj, że pole istnieje — używaj wartości domyślnych.",
              "Zapisuj wersję formatu razem z danymi.",
              "Waliduj dane wejściowe przed użyciem w logice biznesowej."
            ),
            note("Bezpieczeństwo QSettings", "QSettings nie jest miejscem na hasła i tokeny. Dane wrażliwe trzymaj w systemowym magazynie sekretów lub zaszyfruj. Plik konfiguracyjny jest zwykle czytelny dla użytkownika."),
            tip("Jedno źródło prawdy", "Jeśli konfiguracja jest większa niż kilka wartości, rozważ własny obiekt ustawień z właściwościami Q_PROPERTY i zapisem do JSON. QSettings zostaw dla prostych preferencji."),
            warn("Błąd parsowania JSON nie może kończyć się wyczyszczeniem pliku. Zachowaj kopię uszkodzonego dokumentu, pokaż komunikat i pozwól użytkownikowi zdecydować. Ciche nadpisanie danych to najgorszy scenariusz."),
            exercise("Konfiguracja z wersją", "Zaprojektuj format JSON z polem version i zapisuj listę projektów. Dodaj odczyt wersji 1 i migrację do wersji 2. Sprawdź, że plik z nieznaną wersją nie jest nadpisywany.", "Błąd parsowania jest raportowany", "Migracja jest idempotentna", "Nieznana wersja nie niszczy danych")
          ])
        ]
      },
      {
        title: "Komunikacja",
        lessons: [
          l("v7-03", "HTTP asynchronicznie", 60, 60, "QNetworkAccessManager, cykl życia odpowiedzi i REST bez blokowania GUI.", [
            lead("QNetworkAccessManager jest asynchroniczny z założenia. Każde żądanie zwraca obiekt QNetworkReply, który emituje sygnały po dostępności danych, zakończeniu lub błędzie. Nie czekasz w pętli — wracasz do pętli zdarzeń."),
            p("Sieć jest zawodna: brak połączenia, timeout, przekierowanie, odpowiedź 500, przerwane pobieranie. Dobry kod obsługuje wszystkie te przypadki i nie zakłada, że odpowiedź przyjdzie natychmiast. QNetworkReply trzeba też poprawnie zniszczyć."),
            code("C++", "żądanie GET", `auto *manager = new QNetworkAccessManager(this);
QNetworkRequest request(QUrl("https://api.example.com/projekty"));
request.setHeader(QNetworkRequest::UserAgentHeader, "MojaAplikacja/1.0");
request.setTransferTimeout(15000);

QNetworkReply *reply = manager->get(request);
connect(reply, &QNetworkReply::finished, this, [reply] {
    if (reply->error() != QNetworkReply::NoError) {
        qWarning() << "Błąd sieci:" << reply->errorString();
        reply->deleteLater();
        return;
    }

    const int status = reply->attribute(
        QNetworkRequest::HttpStatusCodeAttribute).toInt();
    if (status < 200 || status >= 300) {
        qWarning() << "HTTP" << status;
        reply->deleteLater();
        return;
    }

    const QByteArray dane = reply->readAll();
    // parsowanie JSON i aktualizacja modelu
    reply->deleteLater();
});`),
            h("POST i nagłówki"),
            code("C++", "POST JSON", `QNetworkRequest request(QUrl("https://api.example.com/projekty"));
request.setHeader(QNetworkRequest::ContentTypeHeader, "application/json");

const QJsonObject obj {
    { "nazwa", "Nowy projekt" },
    { "opis", "Utworzony z aplikacji" }
};
const QByteArray body = QJsonDocument(obj).toJson(QJsonDocument::Compact);

QNetworkReply *reply = manager->post(request, body);
connect(reply, &QNetworkReply::finished, this, [reply] {
    // obsługa statusu i treści odpowiedzi
    reply->deleteLater();
});`),
            list(
              "<strong>QNetworkRequest</strong> — URL, nagłówki, timeout, polityka przekierowań.",
              "<strong>QNetworkReply</strong> — odpowiedź, status, nagłówki, błędy, postęp.",
              "<strong>downloadProgress</strong> — postęp pobierania dużych plików.",
              "<strong>sslErrors</strong> — obsługa błędów certyfikatów; nie ignoruj bez zrozumienia.",
              "<strong>QNetworkDiskCache</strong> — cache odpowiedzi HTTP."
            ),
            note("deleteLater na reply", "Każdy QNetworkReply musi zostać zniszczony. Najbezpieczniej wywołać deleteLater w handlerze finished, także w ścieżce błędu. Zapomnienie o tym prowadzi do wycieku pamięci przy każdym żądaniu."),
            tip("Jedna warstwa klienta", "Nie rozrzucaj QNetworkAccessManager po całym interfejsie. Utwórz usługę API z metodami domenowymi i sygnałami wyników. GUI powinno znać tylko intencje, nie szczegóły HTTP."),
            warn("Nie ignoruj błędów SSL. Wyłączenie weryfikacji certyfikatu „na chwilę” bardzo często zostaje w kodzie produkcyjnym i otwiera aplikację na atak man-in-the-middle. Jeśli używasz self-signed w testach, zrób to w jawnie oddzielonej konfiguracji."),
            exercise("Klient API", "Zbuduj usługę pobierającą listę elementów z publicznego API i wyświetlającą ją w QListView. Obsłuż brak sieci, timeout, status 4xx/5xx i pustą odpowiedź. Dodaj przycisk odświeżania i wskaźnik ładowania.", "Każdy reply jest niszczony", "Błędy są widoczne dla użytkownika", "GUI nie blokuje się podczas żądania")
          ]),
          l("v7-04", "Gniazda TCP i protokoły", 60, 60, "QTcpSocket, QTcpServer i ramkowanie wiadomości.", [
            lead("TCP to strumień bajtów, nie sekwencja wiadomości. Jeśli sam nie zdefiniujesz granic, odbiorca nie wie, gdzie kończy się jeden komunikat. Ramkowanie jest ważniejsze niż samo połączenie."),
            p("QTcpSocket łączy się z serwerem i emituje sygnały connected, readyRead, disconnected oraz errorOccurred. QTcpServer nasłuchuje i tworzy socket dla każdego klienta. Oba są asynchroniczne i wymagają buforowania danych, które mogą przyjść w dowolnych porcjach."),
            code("C++", "serwer z ramkowaniem długością", `class Serwer : public QObject {
    Q_OBJECT
public:
    explicit Serwer(QObject *parent = nullptr) : QObject(parent)
    {
        connect(&m_server, &QTcpServer::newConnection,
                this, &Serwer::nowyKlient);
        m_server.listen(QHostAddress::Any, 45454);
    }

private slots:
    void nowyKlient()
    {
        while (QTcpSocket *socket = m_server.nextPendingConnection()) {
            connect(socket, &QTcpSocket::readyRead,
                    this, [this, socket] { czytaj(socket); });
            connect(socket, &QTcpSocket::disconnected,
                    socket, &QObject::deleteLater);
        }
    }

    void czytaj(QTcpSocket *socket)
    {
        m_bufory[socket].append(socket->readAll());
        QByteArray &buf = m_bufory[socket];

        while (buf.size() >= 4) {
            const quint32 dlugosc =
                qFromBigEndian<quint32>(buf.constData());
            if (buf.size() < 4 + static_cast<int>(dlugosc)) break;

            const QByteArray ramka = buf.mid(4, dlugosc);
            buf.remove(0, 4 + dlugosc);
            obsluz(socket, ramka);
        }
    }

    void obsluz(QTcpSocket *socket, const QByteArray &ramka)
    {
        // ramka jest kompletną wiadomością
        socket->write(ramka); // echo
    }

private:
    QTcpServer m_server;
    QHash<QTcpSocket *, QByteArray> m_bufory;
};`),
            h("UDP i datagramy"),
            p("QUdpSocket zachowuje granice datagramów, ale nie gwarantuje dostarczenia ani kolejności. Nadaje się do zapytań discovery, strumieni czasu rzeczywistego i prostych protokołów lokalnych. Do niezawodnej wymiany danych używaj TCP lub QUIC, jeśli dostępny."),
            list(
              "<strong>QTcpSocket</strong> — połączenie strumieniowe, niezawodne, wymaga ramkowania.",
              "<strong>QTcpServer</strong> — nasłuchiwanie i accept nowych klientów.",
              "<strong>QUdpSocket</strong> — datagramy bez gwarancji, niski narzut.",
              "<strong>QSslSocket</strong> — TLS na bazie TCP; konfiguracja certyfikatów i weryfikacji.",
              "<strong>QDataStream</strong> — wygodna serializacja z jawną wersją protokołu."
            ),
            note("Backpressure", "Jeśli klient wysyła szybciej, niż serwer przetwarza, bufor rośnie. Ustal limity, zamykaj wolnych klientów albo stosuj żądania i odpowiedzi z ograniczeniem tempa. Nie pozwól, aby jeden klient zużył całą pamięć procesu."),
            tip("Zdefiniuj protokół", "Nawet prosty protokół powinien mieć wersję, typ wiadomości, długość i ładunek. Zapisz go w dokumentacji obok kodu. Bez tego każda zmiana kończy się niezgodnością klientów."),
            warn("Nie zakładaj, że readyRead dostarcza całą wiadomość. TCP może podzielić ją na wiele fragmentów albo połączyć kilka wiadomości w jeden odczyt. Zawsze buforuj i parsuj według długości."),
            exercise("Echo z ramkami", "Napisz serwer i klienta TCP, którzy wymieniają wiadomości z 4-bajtowym prefiksem długości. Wyślij kilka wiadomości szybko pod rząd i sprawdź, że serwer odbiera je w całości i w kolejności. Dodaj limit rozmiaru ramki.", "Bufory obsługują częściowe dane", "Limit chroni przed ogromną ramką", "Rozłączenie klienta czyści zasoby")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: sieć i dane",
      questions: [
        { q: "Dlaczego do zapisu pliku warto użyć QSaveFile?", options: ["Jest szybszy od QFile", "Zapisuje atomowo przez plik tymczasowy i commit", "Automatycznie szyfruje dane", "Nie wymaga sprawdzania błędów"], answer: 1, explain: "QSaveFile chroni oryginał: dane trafiają do pliku tymczasowego, a commit atomowo zastępuje plik docelowy." },
        { q: "Co należy zrobić z QNetworkReply po zakończeniu?", options: ["Zignorować", "Wywołać deleteLater(), także w ścieżce błędu", "Wywołać abort() zawsze", "Zapisać w globalnej liście"], answer: 1, explain: "Każdy reply trzeba zniszczyć. deleteLater w handlerze finished jest bezpieczne również przy błędzie." },
        { q: "Dlaczego TCP wymaga ramkowania wiadomości?", options: ["TCP gubi pakiety", "TCP jest strumieniem bajtów i nie zachowuje granic wiadomości", "Qt nie obsługuje TCP", "TCP nie ma adresów IP"], answer: 1, explain: "TCP dostarcza strumień bajtów. Granice wiadomości trzeba zdefiniować samodzielnie, np. przez prefiks długości." },
        { q: "Do czego najlepiej nadaje się QSettings?", options: ["Do przechowywania dużych plików binarnych", "Do prostych preferencji użytkownika", "Do bazy danych z transakcjami", "Do haseł i tokenów"], answer: 1, explain: "QSettings jest przeznaczony do prostych ustawień. Nie jest bazą danych i nie powinien przechowywać sekretów." }
      ]
    }
  });
})();
