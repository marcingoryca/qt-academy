/* SIGNAL — kurs 07: Sieć, pliki i dane / Network, files and data */
(function () {
  const { b, p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "siec",
    title: b("Sieć, pliki i dane", "Network, files and data"),
    subtitle: b("QIODevice, JSON, QSettings, HTTP i gniazda w praktyce aplikacji Qt.", "QIODevice, JSON, QSettings, HTTP and sockets in real Qt applications."),
    level: "Średni",
    hours: 4,
    palette: ["#0284c7", "#06b6d4"],
    motif: "network",
    icon: "compass",
    description: b("Praca z danymi poza interfejsem: bezpieczny zapis plików, serializacja JSON, ustawienia użytkownika, asynchroniczny HTTP i gniazda TCP. Kurs pokazuje, jak projektować I/O, które nie blokuje GUI i nie gubi danych.", "Working with data outside the interface: safe file writing, JSON serialisation, user settings, asynchronous HTTP and TCP sockets. This course shows how to design I/O that neither blocks the GUI nor loses data."),
    outcomes: [
      b("Czytasz i zapisujesz pliki bezpiecznie oraz używasz zasobów Qt.", "You read and write files safely and use Qt resources."),
      b("Serializujesz dane do JSON i zarządzasz konfiguracją przez QSettings.", "You serialise data to JSON and manage configuration through QSettings."),
      b("Budujesz asynchroniczną komunikację HTTP i TCP z obsługą błędów.", "You build asynchronous HTTP and TCP communication with proper error handling.")
    ],
    modules: [
      {
        title: b("Pliki i konfiguracja", "Files and configuration"),
        lessons: [
          l("v7-01", b("QIODevice, pliki i zasoby", "QIODevice, files and resources"), 55, 60, b("QFile, QSaveFile, strumienie i dane wkompilowane w aplikację.", "QFile, QSaveFile, streams and data compiled into the application."), [
            lead(b("W Qt prawie wszystko, co czyta lub pisze dane, jest QIODevice: plik, gniazdo, bufor, proces, zasób. Wspólny interfejs pozwala pisać kod niezależny od źródła danych i składać strumienie warstwowo.", "In Qt almost everything that reads or writes data is a QIODevice: a file, a socket, a buffer, a process, a resource. The shared interface lets you write code that is independent of the data source and to stack streams in layers.")),
            p(b("QFile reprezentuje plik na dysku. QTextStream czyta i pisze tekst z kodowaniem, a QDataStream — dane binarne w kontrolowanym formacie. QBuffer pozwala traktować tablicę bajtów jak urządzenie, co bywa przydatne w testach i serializacji. QProcess również jest QIODevice, więc można czytać jego wyjście w ten sam sposób.", "QFile represents a file on disk. QTextStream reads and writes text with an encoding, while QDataStream handles binary data in a controlled format. QBuffer lets you treat a byte array as a device, which is often useful in tests and serialisation. QProcess is also a QIODevice, so you can read its output in exactly the same way.")),
            code("C++", b("odczyt i zapis tekstu", "reading and writing text"), `QFile plik("notatki.txt");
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
            h(b("QSaveFile zamiast QFile do zapisu", "QSaveFile instead of QFile for writing")),
            p(b("Zapis bezpośrednio do pliku jest niebezpieczny: awaria w połowie operacji zostawia uszkodzoną zawartość. <code>QSaveFile</code> pisze do pliku tymczasowego, a po wywołaniu <code>commit()</code> atomowo zastępuje oryginał. To prosty sposób na ochronę danych użytkownika.", "Writing straight to the target file is dangerous: a failure halfway through leaves corrupted content. <code>QSaveFile</code> writes to a temporary file and, once <code>commit()</code> is called, atomically replaces the original. It is a simple way to protect user data.")),
            h(b("Zasoby wkompilowane", "Compiled-in resources")),
            p(b("Qt Resource System pozwala dołączyć pliki do aplikacji. Zasoby są dostępne pod ścieżką zaczynającą się od dwukropka, np. <code>:/icons/save.svg</code>. W Qt 6 zasoby dodaje się przez CMake, bez ręcznego pliku .qrc w prostych przypadkach.", "The Qt Resource System lets you bundle files into the application. Resources are available under a path starting with a colon, e.g. <code>:/icons/save.svg</code>. In Qt 6 resources are added through CMake, without a hand-written .qrc file in simple cases.")),
            code("CMake", b("zasoby w CMake", "resources in CMake"), `qt_add_resources(app "obrazy"
    PREFIX "/"
    FILES
        assets/logo.svg
        assets/ikona.png
)

# W kodzie: QIcon(":/assets/logo.svg")`),
            list(
              b("<strong>QFileInfo</strong> — metadane: rozmiar, czas, rozszerzenie, ścieżka absolutna.", "<strong>QFileInfo</strong> — metadata: size, time, extension, absolute path."),
              b("<strong>QDir</strong> — listowanie, tworzenie katalogów, ścieżki względne.", "<strong>QDir</strong> — listing, creating directories, relative paths."),
              b("<strong>QStandardPaths</strong> — właściwe katalogi na dane, konfigurację i cache.", "<strong>QStandardPaths</strong> — the right directories for data, configuration and cache."),
              b("<strong>QTemporaryFile</strong> — bezpieczny plik tymczasowy usuwany automatycznie.", "<strong>QTemporaryFile</strong> — a safe temporary file that is deleted automatically.")
            ),
            note(b("Ścieżki zapisuj przez QStandardPaths", "Write paths through QStandardPaths"), b("Nie zakładaj, że katalog aplikacji jest zapisywalny. Na Windows dane użytkownika trafiają do AppData, na macOS do Library, na Linuksie do XDG. QStandardPaths::writableLocation zwraca właściwe miejsce.", "Do not assume the application directory is writable. On Windows user data goes to AppData, on macOS to Library, on Linux to XDG. QStandardPaths::writableLocation returns the right place.")),
            tip(b("Ustaw kodowanie jawnie", "Set the encoding explicitly"), b("Domyślne kodowanie QTextStream może zależeć od ustawień systemowych. Ustaw UTF-8, jeśli format pliku ma być przenośny. W Qt 6 domyślnie jest to UTF-8, ale jawne ustawienie dokumentuje intencję.", "The default QTextStream encoding can depend on system settings. Set UTF-8 if the file format is meant to be portable. In Qt 6 the default already is UTF-8, but an explicit setting documents the intent.")),
            warn(b("Nie zapisuj dużych plików w całości w pamięci, jeśli nie musisz. Strumieniuj dane porcjami i sprawdzaj stan urządzenia. Przy plikach o rozmiarze gigabajtów prosty readAll() może zakończyć aplikację brakiem pamięci.", "Do not keep large files entirely in memory unless you have to. Stream the data in chunks and check the state of the device. With gigabyte-sized files a plain readAll() can bring the application down with an out-of-memory error.")),
            exercise(b("Notatnik odporny na awarie", "A crash-proof notepad"), b("Zaimplementuj zapis notatki przez QSaveFile oraz odczyt z obsługą błędów. Dodaj informację o błędzie w interfejsie. Następnie przerwij zapis w połowie (np. przez warunek w kodzie) i sprawdź, że oryginalny plik pozostaje nienaruszony.", "Implement saving a note through QSaveFile and reading it back with error handling. Show the error message in the interface. Then interrupt the save halfway (for example with a condition in the code) and verify that the original file stays intact."), b("Błąd otwarcia jest raportowany", "An open failure is reported"), b("commit() jest sprawdzany", "commit() is checked"), b("Oryginał nie ginie przy nieudanym zapisie", "The original survives a failed save"))
          ]),
          l("v7-02", b("JSON, QSettings i migracje", "JSON, QSettings and migrations"), 55, 60, b("Serializacja, walidacja i konfiguracja, która przetrwa aktualizację.", "Serialisation, validation and configuration that survives an update."), [
            lead(b("Aplikacja komunikuje się ze światem przez dane. JSON jest czytelny i elastyczny, ale wymaga walidacji. QSettings jest wygodny, ale ma własne zasady i ograniczenia. Oba mechanizmy trzeba projektować z myślą o przyszłych wersjach.", "An application talks to the world through data. JSON is readable and flexible but demands validation. QSettings is convenient but has its own rules and limits. Both mechanisms must be designed with future versions in mind.")),
            p(b("QJsonDocument reprezentuje dokument, QJsonObject — mapę kluczy, a QJsonArray — listę. Parsowanie zwraca dokument oraz błąd z pozycją. Zawsze sprawdzaj błąd: uszkodzony plik konfiguracyjny nie może wywołać wyjątku ani cichego wyzerowania stanu.", "QJsonDocument represents a document, QJsonObject a map of keys and QJsonArray a list. Parsing returns the document together with an error carrying a position. Always check the error: a corrupted configuration file must never throw an exception or silently reset the state.")),
            code("C++", b("JSON z walidacją", "JSON with validation"), `QFile plik(ścieżka);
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
            h(b("QSettings", "QSettings")),
            p(b("QSettings przechowuje konfigurację w rejestrze Windows lub plikach INI/plist. Obsługuje grupy, tablice i wartości domyślne. Nie jest bazą danych i nie nadaje się do dużych struktur — do tego lepszy jest JSON lub SQLite. QSettings świetnie sprawdza się do preferencji: motyw, rozmiar okna, ostatnio otwarte pliki.", "QSettings stores configuration in the Windows registry or in INI/plist files. It supports groups, arrays and default values. It is not a database and is unsuitable for large structures — JSON or SQLite is better for that. QSettings excels at preferences: theme, window size, recently opened files.")),
            code("C++", b("ustawienia z domyślnymi wartościami", "settings with default values"), `QSettings ustawienia("MojaFirma", "MojaAplikacja");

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
            h(b("Migracje formatu", "Format migrations")),
            p(b("Każdy zapisany format ma wersję. Umieść w dokumencie pole <code>version</code> i obsłuż starsze wersje przy odczycie. Migracja powinna być jednokierunkowa i idempotentna: uruchomienie jej dwa razy nie może zepsuć danych. Po migracji zapisz dokument w nowym formacie.", "Every persisted format has a version. Put a <code>version</code> field in the document and handle older versions when reading. A migration should be one-way and idempotent: running it twice must not damage the data. After migrating, save the document in the new format.")),
            list(
              b("Zawsze sprawdzaj typ wartości JSON, zanim rzutujesz.", "Always check the type of a JSON value before casting it."),
              b("Nie zakładaj, że pole istnieje — używaj wartości domyślnych.", "Do not assume a field exists — use default values."),
              b("Zapisuj wersję formatu razem z danymi.", "Store the format version together with the data."),
              b("Waliduj dane wejściowe przed użyciem w logice biznesowej.", "Validate input data before using it in business logic.")
            ),
            note(b("Bezpieczeństwo QSettings", "QSettings and security"), b("QSettings nie jest miejscem na hasła i tokeny. Dane wrażliwe trzymaj w systemowym magazynie sekretów lub zaszyfruj. Plik konfiguracyjny jest zwykle czytelny dla użytkownika.", "QSettings is not the place for passwords and tokens. Keep sensitive data in the system secret store or encrypt it. The configuration file is usually readable by the user.")),
            tip(b("Jedno źródło prawdy", "A single source of truth"), b("Jeśli konfiguracja jest większa niż kilka wartości, rozważ własny obiekt ustawień z właściwościami Q_PROPERTY i zapisem do JSON. QSettings zostaw dla prostych preferencji.", "If the configuration grows beyond a handful of values, consider your own settings object with Q_PROPERTY properties and JSON persistence. Leave QSettings for simple preferences.")),
            warn(b("Błąd parsowania JSON nie może kończyć się wyczyszczeniem pliku. Zachowaj kopię uszkodzonego dokumentu, pokaż komunikat i pozwól użytkownikowi zdecydować. Ciche nadpisanie danych to najgorszy scenariusz.", "A JSON parsing error must never end with the file being wiped. Keep a copy of the broken document, show a message and let the user decide. Silently overwriting data is the worst possible outcome.")),
            exercise(b("Konfiguracja z wersją", "Configuration with a version"), b("Zaprojektuj format JSON z polem version i zapisuj listę projektów. Dodaj odczyt wersji 1 i migrację do wersji 2. Sprawdź, że plik z nieznaną wersją nie jest nadpisywany.", "Design a JSON format with a version field and persist a list of projects. Add reading of version 1 and a migration to version 2. Verify that a file with an unknown version is never overwritten."), b("Błąd parsowania jest raportowany", "A parsing error is reported"), b("Migracja jest idempotentna", "The migration is idempotent"), b("Nieznana wersja nie niszczy danych", "An unknown version does not destroy data"))
          ])
        ]
      },
      {
        title: b("Komunikacja", "Communication"),
        lessons: [
          l("v7-03", b("HTTP asynchronicznie", "HTTP asynchronously"), 60, 60, b("QNetworkAccessManager, cykl życia odpowiedzi i REST bez blokowania GUI.", "QNetworkAccessManager, the reply lifecycle and REST without blocking the GUI."), [
            lead(b("QNetworkAccessManager jest asynchroniczny z założenia. Każde żądanie zwraca obiekt QNetworkReply, który emituje sygnały po dostępności danych, zakończeniu lub błędzie. Nie czekasz w pętli — wracasz do pętli zdarzeń.", "QNetworkAccessManager is asynchronous by design. Every request returns a QNetworkReply object that emits signals when data becomes available, when it finishes or when it fails. You do not wait in a loop — you return to the event loop.")),
            p(b("Sieć jest zawodna: brak połączenia, timeout, przekierowanie, odpowiedź 500, przerwane pobieranie. Dobry kod obsługuje wszystkie te przypadki i nie zakłada, że odpowiedź przyjdzie natychmiast. QNetworkReply trzeba też poprawnie zniszczyć.", "The network is unreliable: no connection, timeouts, redirects, a 500 response, an interrupted download. Good code handles all of these cases and never assumes the response arrives immediately. QNetworkReply also has to be destroyed properly.")),
            code("C++", b("żądanie GET", "a GET request"), `auto *manager = new QNetworkAccessManager(this);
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
            h(b("POST i nagłówki", "POST and headers")),
            code("C++", b("POST JSON", "POST JSON"), `QNetworkRequest request(QUrl("https://api.example.com/projekty"));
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
              b("<strong>QNetworkRequest</strong> — URL, nagłówki, timeout, polityka przekierowań.", "<strong>QNetworkRequest</strong> — URL, headers, timeout, redirect policy."),
              b("<strong>QNetworkReply</strong> — odpowiedź, status, nagłówki, błędy, postęp.", "<strong>QNetworkReply</strong> — response, status, headers, errors, progress."),
              b("<strong>downloadProgress</strong> — postęp pobierania dużych plików.", "<strong>downloadProgress</strong> — progress when downloading large files."),
              b("<strong>sslErrors</strong> — obsługa błędów certyfikatów; nie ignoruj bez zrozumienia.", "<strong>sslErrors</strong> — handling certificate errors; do not ignore them without understanding the consequences."),
              b("<strong>QNetworkDiskCache</strong> — cache odpowiedzi HTTP.", "<strong>QNetworkDiskCache</strong> — an HTTP response cache.")
            ),
            note(b("deleteLater na reply", "deleteLater on the reply"), b("Każdy QNetworkReply musi zostać zniszczony. Najbezpieczniej wywołać deleteLater w handlerze finished, także w ścieżce błędu. Zapomnienie o tym prowadzi do wycieku pamięci przy każdym żądaniu.", "Every QNetworkReply must be destroyed. The safest approach is to call deleteLater in the finished handler, including on the error path. Forgetting it leaks memory on every single request.")),
            tip(b("Jedna warstwa klienta", "One client layer"), b("Nie rozrzucaj QNetworkAccessManager po całym interfejsie. Utwórz usługę API z metodami domenowymi i sygnałami wyników. GUI powinno znać tylko intencje, nie szczegóły HTTP.", "Do not scatter QNetworkAccessManager across the whole interface. Create an API service with domain methods and result signals. The GUI should only know intentions, not HTTP details.")),
            warn(b("Nie ignoruj błędów SSL. Wyłączenie weryfikacji certyfikatu „na chwilę” bardzo często zostaje w kodzie produkcyjnym i otwiera aplikację na atak man-in-the-middle. Jeśli używasz self-signed w testach, zrób to w jawnie oddzielonej konfiguracji.", "Do not ignore SSL errors. Disabling certificate verification “just for a moment” very often stays in production code and exposes the application to man-in-the-middle attacks. If you use self-signed certificates in tests, do it in an explicitly separate configuration.")),
            exercise(b("Klient API", "An API client"), b("Zbuduj usługę pobierającą listę elementów z publicznego API i wyświetlającą ją w QListView. Obsłuż brak sieci, timeout, status 4xx/5xx i pustą odpowiedź. Dodaj przycisk odświeżania i wskaźnik ładowania.", "Build a service that fetches a list of items from a public API and displays it in a QListView. Handle no network, timeouts, 4xx/5xx statuses and an empty response. Add a refresh button and a loading indicator."), b("Każdy reply jest niszczony", "Every reply is destroyed"), b("Błędy są widoczne dla użytkownika", "Errors are visible to the user"), b("GUI nie blokuje się podczas żądania", "The GUI does not block during the request"))
          ]),
          l("v7-04", b("Gniazda TCP i protokoły", "TCP sockets and protocols"), 60, 60, b("QTcpSocket, QTcpServer i ramkowanie wiadomości.", "QTcpSocket, QTcpServer and message framing."), [
            lead(b("TCP to strumień bajtów, nie sekwencja wiadomości. Jeśli sam nie zdefiniujesz granic, odbiorca nie wie, gdzie kończy się jeden komunikat. Ramkowanie jest ważniejsze niż samo połączenie.", "TCP is a stream of bytes, not a sequence of messages. If you do not define the boundaries yourself, the receiver cannot tell where one message ends. Framing matters more than the connection itself.")),
            p(b("QTcpSocket łączy się z serwerem i emituje sygnały connected, readyRead, disconnected oraz errorOccurred. QTcpServer nasłuchuje i tworzy socket dla każdego klienta. Oba są asynchroniczne i wymagają buforowania danych, które mogą przyjść w dowolnych porcjach.", "QTcpSocket connects to a server and emits the connected, readyRead, disconnected and errorOccurred signals. QTcpServer listens and creates a socket for each client. Both are asynchronous and require buffering data, which can arrive in arbitrary chunks.")),
            code("C++", b("serwer z ramkowaniem długością", "a server with length framing"), `class Serwer : public QObject {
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
            h(b("UDP i datagramy", "UDP and datagrams")),
            p(b("QUdpSocket zachowuje granice datagramów, ale nie gwarantuje dostarczenia ani kolejności. Nadaje się do zapytań discovery, strumieni czasu rzeczywistego i prostych protokołów lokalnych. Do niezawodnej wymiany danych używaj TCP lub QUIC, jeśli dostępny.", "QUdpSocket preserves datagram boundaries but guarantees neither delivery nor ordering. It suits discovery queries, real-time streams and simple local protocols. For reliable data exchange use TCP, or QUIC when available.")),
            list(
              b("<strong>QTcpSocket</strong> — połączenie strumieniowe, niezawodne, wymaga ramkowania.", "<strong>QTcpSocket</strong> — a stream connection, reliable, requires framing."),
              b("<strong>QTcpServer</strong> — nasłuchiwanie i accept nowych klientów.", "<strong>QTcpServer</strong> — listening and accepting new clients."),
              b("<strong>QUdpSocket</strong> — datagramy bez gwarancji, niski narzut.", "<strong>QUdpSocket</strong> — datagrams without guarantees, low overhead."),
              b("<strong>QSslSocket</strong> — TLS na bazie TCP; konfiguracja certyfikatów i weryfikacji.", "<strong>QSslSocket</strong> — TLS on top of TCP; certificate and verification configuration."),
              b("<strong>QDataStream</strong> — wygodna serializacja z jawną wersją protokołu.", "<strong>QDataStream</strong> — convenient serialisation with an explicit protocol version.")
            ),
            note(b("Backpressure", "Backpressure"), b("Jeśli klient wysyła szybciej, niż serwer przetwarza, bufor rośnie. Ustal limity, zamykaj wolnych klientów albo stosuj żądania i odpowiedzi z ograniczeniem tempa. Nie pozwól, aby jeden klient zużył całą pamięć procesu.", "If a client sends faster than the server processes, the buffer grows. Set limits, close slow clients or switch to request-response with rate limiting. Never let a single client consume the whole process memory.")),
            tip(b("Zdefiniuj protokół", "Define the protocol"), b("Nawet prosty protokół powinien mieć wersję, typ wiadomości, długość i ładunek. Zapisz go w dokumentacji obok kodu. Bez tego każda zmiana kończy się niezgodnością klientów.", "Even a simple protocol should have a version, a message type, a length and a payload. Document it next to the code. Without that, every change ends in incompatible clients.")),
            warn(b("Nie zakładaj, że readyRead dostarcza całą wiadomość. TCP może podzielić ją na wiele fragmentów albo połączyć kilka wiadomości w jeden odczyt. Zawsze buforuj i parsuj według długości.", "Do not assume readyRead delivers a whole message. TCP may split it into many fragments or merge several messages into one read. Always buffer and parse by length.")),
            exercise(b("Echo z ramkami", "Echo with frames"), b("Napisz serwer i klienta TCP, którzy wymieniają wiadomości z 4-bajtowym prefiksem długości. Wyślij kilka wiadomości szybko pod rząd i sprawdź, że serwer odbiera je w całości i w kolejności. Dodaj limit rozmiaru ramki.", "Write a TCP server and client that exchange messages with a 4-byte length prefix. Send several messages in quick succession and verify that the server receives them complete and in order. Add a frame size limit."), b("Bufory obsługują częściowe dane", "The buffers handle partial data"), b("Limit chroni przed ogromną ramką", "The limit protects against a huge frame"), b("Rozłączenie klienta czyści zasoby", "A client disconnect releases the resources"))
          ])
        ]
      }
    ],
    quiz: {
      title: b("Sprawdzenie wiedzy: sieć i dane", "Knowledge check: network and data"),
      questions: [
        { q: b("Dlaczego do zapisu pliku warto użyć QSaveFile?", "Why is it worth using QSaveFile to write a file?"), options: [b("Jest szybszy od QFile", "It is faster than QFile"), b("Zapisuje atomowo przez plik tymczasowy i commit", "It writes atomically through a temporary file and commit"), b("Automatycznie szyfruje dane", "It encrypts data automatically"), b("Nie wymaga sprawdzania błędów", "It does not require checking for errors")], answer: 1, explain: b("QSaveFile chroni oryginał: dane trafiają do pliku tymczasowego, a commit atomowo zastępuje plik docelowy.", "QSaveFile protects the original: the data goes into a temporary file and commit atomically replaces the target file.") },
        { q: b("Co należy zrobić z QNetworkReply po zakończeniu?", "What should you do with a QNetworkReply once it finishes?"), options: [b("Zignorować", "Ignore it"), b("Wywołać deleteLater(), także w ścieżce błędu", "Call deleteLater(), including on the error path"), b("Wywołać abort() zawsze", "Always call abort()"), b("Zapisać w globalnej liście", "Store it in a global list")], answer: 1, explain: b("Każdy reply trzeba zniszczyć. deleteLater w handlerze finished jest bezpieczne również przy błędzie.", "Every reply has to be destroyed. deleteLater in the finished handler is safe on the error path too.") },
        { q: b("Dlaczego TCP wymaga ramkowania wiadomości?", "Why does TCP require message framing?"), options: [b("TCP gubi pakiety", "TCP loses packets"), b("TCP jest strumieniem bajtów i nie zachowuje granic wiadomości", "TCP is a byte stream and does not preserve message boundaries"), b("Qt nie obsługuje TCP", "Qt does not support TCP"), b("TCP nie ma adresów IP", "TCP has no IP addresses")], answer: 1, explain: b("TCP dostarcza strumień bajtów. Granice wiadomości trzeba zdefiniować samodzielnie, np. przez prefiks długości.", "TCP delivers a byte stream. Message boundaries must be defined yourself, for example with a length prefix.") },
        { q: b("Do czego najlepiej nadaje się QSettings?", "What is QSettings best suited for?"), options: [b("Do przechowywania dużych plików binarnych", "Storing large binary files"), b("Do prostych preferencji użytkownika", "Simple user preferences"), b("Do bazy danych z transakcjami", "A database with transactions"), b("Do haseł i tokenów", "Passwords and tokens")], answer: 1, explain: b("QSettings jest przeznaczony do prostych ustawień. Nie jest bazą danych i nie powinien przechowywać sekretów.", "QSettings is meant for simple settings. It is not a database and should not store secrets.") }
      ]
    }
  });
})();
