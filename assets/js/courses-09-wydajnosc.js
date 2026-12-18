/* SIGNAL — kurs 09: Wydajność i diagnostyka */
(function () {
  const { p, h, lead, list, steps, tip, warn, note, keys, quote, code, exercise, l, c } = window.VD;

  c({
    id: "wydajnosc",
    title: "Wydajność i diagnostyka",
    subtitle: "Profilowanie, responsywność, pamięć i logowanie bez zgadywania.",
    level: "Zaawansowany",
    hours: 4,
    palette: ["#16a34a", "#f59e0b"],
    motif: "performance",
    icon: "zap",
    description: "Praktyczna diagnostyka aplikacji Qt: jak znaleźć wąskie gardło, dlaczego interfejs się zacina, gdzie ucieka pamięć i jak zbudować logowanie, które pomaga, a nie zaśmieca. Bez mikrooptymalizacji bez pomiaru.",
    outcomes: [
      "Profilujesz aplikację i interpretujesz wyniki.",
      "Diagnozujesz zacinanie interfejsu i nadmierne odświeżenia.",
      "Wykrywasz wycieki pamięci i budujesz sensowne logowanie."
    ],
    modules: [
      {
        title: "Pomiar",
        lessons: [
          l("v9-01", "Profilowanie zamiast zgadywania", 55, 60, "Qt Creator, próbkowanie, instrumentacja i baseline.", [
            lead("Wydajność zaczyna się od pytania „gdzie naprawdę tracimy czas?”, a nie „co można zoptymalizować?”. Bez pomiaru większość optymalizacji trafia w miejsca, które nie mają znaczenia, i zwiększa złożoność kodu."),
            p("Qt Creator ma wbudowane narzędzia analizy: Profiler (Valgrind/Callgrind na Linuksie), narzędzia Qt Quick, debugger i podgląd zdarzeń. Na Windows i macOS często lepiej sprawdzają się narzędzia systemowe lub zewnętrzne — Visual Studio Profiler, Instruments, perf, Tracy. Ważne jest ustalenie baseline i porównywanie wyników w tych samych warunkach."),
            h("Rodzaje profilowania"),
            list(
              "<strong>Próbkowanie</strong> — okresowo zapisuje stos wywołań; niski narzut, dobre do ogólnego obrazu.",
              "<strong>Instrumentacja</strong> — dokładne czasy wybranych funkcji; wymaga zmian w kodzie lub wsparcia kompilatora.",
              "<strong>Analiza alokacji</strong> — pokazuje, gdzie powstaje najwięcej obiektów i gdzie rosną bufory.",
              "<strong>Trace Qt Quick</strong> — klatki, bindingi, kompilacja QML i praca sceny."
            ),
            code("C++", "punkt pomiarowy", `#include <QElapsedTimer>

void Okno::odswiezModel()
{
    QElapsedTimer timer;
    timer.start();

    const auto dane = pobierzDane();
    model->ustawDane(dane);

    qCDebug(perfLog) << "Odświeżenie modelu:"
                     << timer.nsecsElapsed() / 1'000'000.0 << "ms"
                     << "rekordów:" << dane.size();
}`),
            p("Pojedynczy pomiar nie wystarcza. Zbierz serię, usuń skrajne wartości i porównaj medianę lub percentyl 95. Interfejs może działać dobrze średnio, a mimo to zacinać się przy operacjach, które zdarzają się rzadko. Użytkownik zapamiętuje właśnie te chwile."),
            h("Opóźnienie pętli zdarzeń"),
            p("Responsywność GUI zależy od tego, jak szybko pętla zdarzeń wraca do obsługi wejścia. Jeśli slot trwa 300 ms, użytkownik odczuje zacięcie. Mierz czas między zdarzeniami i szukaj operacji, które blokują wątek GUI. Często to nie „wolny widget”, lecz synchronizacyjne I/O albo obliczenia wykonane w złym miejscu."),
            note("Optymalizuj miarę, nie przeczucie", "Zdefiniuj metrykę: czas startu, czas otwarcia widoku, liczbę odświeżeń, szczytową pamięć, opóźnienie klatki. Bez metryki nie wiesz, czy zmiana pomogła, czy tylko przesunęła koszt."),
            tip("Buduj profil release z symbolami", "Profilowanie builda debug z pełnymi asercjami i bez optymalizacji daje zafałszowany obraz. Używaj konfiguracji RelWithDebInfo: optymalizacja jak w release, ale z symbolami do analizy."),
            warn("Nie optymalizuj na podstawie pojedynczego uruchomienia. Cache, dysk, tło systemu i kompilacja JIT potrafią zmienić wynik o dziesiątki procent. Powtórz pomiar i porównaj rozkład."),
            exercise("Baseline aplikacji", "Wybierz jeden ekran swojej aplikacji, zmierz czas jego otwarcia i liczbę odświeżeń modelu. Zapisz wyniki w trzech seriach. Następnie zmień jedną rzecz i porównaj. Nie zmieniaj więcej niż jednego czynnika naraz.", "Masz zapisany baseline", "Pomiar jest powtarzalny", "Wniosek opiera się na danych")
          ]),
          l("v9-02", "Responsywność i koszt interfejsu", 60, 60, "Layouty, malowanie, cache i praca, która nie może blokować GUI.", [
            lead("Interfejs nie jest wolny dlatego, że „Qt jest wolne”. Najczęściej blokuje go logika wykonana w wątku GUI, zbyt częste odświeżenia albo niepotrzebnie duża scena. Każdy z tych powodów ma inne lekarstwo."),
            p("Wątek GUI obsługuje zdarzenia, malowanie i większość operacji na widgetach. Każda sekunda spędzona w slocie to sekunda, w której okno nie reaguje. Nawet szybkie operacje, powtarzane tysiące razy, potrafią zdominować klatkę. Dlatego najpierw mierz, potem dziel pracę."),
            h("Koszt layoutu"),
            p("Layout przelicza geometrię, gdy zmienia się rozmiar, liczba dzieci lub polityki rozmiaru. Głęboko zagnieżdżone layouty i częste zmiany powodują kaskadowe przeliczenia. Jeśli budujesz dużą listę widgetów, rozważ model/view albo Qt Quick z wirtualizacją zamiast tworzenia tysiąca QWidget."),
            code("C++", "odroczenie i batchowanie aktualizacji", `// Zamiast update() w każdej iteracji pętli:
void Okno::dodajWiele(const QVector<Element> &elementy)
{
    model->beginResetModel();
    model->ustaw(elementy);
    model->endResetModel();

    // Jedno odświeżenie widoku po całej operacji
    widok->update();
}`),
            h("Malowanie i cache"),
            p("Każde wywołanie paintEvent powinno być tanie. Przygotuj dane poza malowaniem, buforuj powtarzalne elementy i unikaj tworzenia QPixmap w środku funkcji. QPixmapCache pomaga przy ikonach i tłach, ale ma limit — nie traktuj go jak nieskończonej pamięci."),
            list(
              "Ładuj duże obrazy asynchronicznie i skaluj do rozmiaru wyświetlania.",
              "Używaj QPixmapCache dla często rysowanych, niezmiennych elementów.",
              "Ogranicz liczbę wywołań update() przez łączenie zmian.",
              "Dla skomplikowanych scen rozważ QGraphicsView lub Qt Quick.",
              "Nie blokuj GUI oczekiwaniem na sieć, dysk lub proces."
            ),
            note("QPixmapCache", "Cache ma globalny limit i może zostać wyczyszczony. Klucz powinien jednoznacznie opisywać obraz, uwzględniając rozmiar i devicePixelRatio. Cache nie zastępuje właściwego zarządzania zasobami."),
            tip("Testuj na słabym sprzęcie", "Nowoczesna stacja robocza ukrywa problemy. Uruchom aplikację na starszym laptopie, z włączonym skalowaniem i bez akceleracji, jeśli ją wspierasz. To tam ujawniają się realne koszty."),
            warn("Wywołanie processEvents w pętli nie czyni aplikacji responsywną. Może wprowadzić ponowne wejście, zniszczyć stan i pogorszyć sytuację. Podziel pracę na etapy i używaj sygnałów zamiast sztucznego oddawania sterowania."),
            exercise("Zimny start", "Zmierz czas otwarcia ekranu z dużą liczbą elementów. Następnie zastąp tworzenie wszystkich widgetów modelem/view albo odrocz ładowanie ciężkich części. Porównaj czas i zużycie pamięci.", "Start nie blokuje GUI", "Liczba widgetów spada", "Pomiar przed i po jest porównywalny")
          ])
        ]
      },
      {
        title: "Pamięć i diagnostyka",
        lessons: [
          l("v9-03", "Pamięć, współdzielenie i wycieki", 60, 60, "Implicit sharing, cykle własności i narzędzia wykrywające wycieki.", [
            lead("Qt oszczędza pamięć dzięki implicit sharing: wiele kopii obiektu może wskazywać na te same dane, dopóki jedna z nich nie zacznie ich modyfikować. To wydajne, ale nie zwalnia z rozumienia własności."),
            p("QString, QByteArray, QVector i wiele innych typów używa copy-on-write. Skopiowanie obiektu jest tanie, a rzeczywista kopia powstaje przy zapisie. Dlatego przekazywanie QString przez wartość jest normalne i często szybsze niż się wydaje. Uważaj jednak na iteratory i referencje: modyfikacja może spowodować odłączenie danych i unieważnić wskaźniki."),
            code("C++", "współdzielenie i odłączenie", `QString a = "duży tekst";
QString b = a;          // brak kopii danych, wspólny bufor

b[0] = 'D';             // copy-on-write: powstaje nowa kopia
// a nadal zawiera "duży tekst", b zawiera "Duży tekst"

// Referencja do elementu może stać się nieaktualna po modyfikacji,
// która wymusza odłączenie. Uważaj na QString::data() i iteratory.`),
            h("Wycieki i cykle"),
            p("QObject z rodzicem jest zwalniany przez drzewo własności. Wyciek pojawia się, gdy obiekt nie ma rodzica i nie jest trzymany przez inteligentny wskaźnik, albo gdy cykl własności nigdy się nie zamyka. QSharedPointer z cyklem (A trzyma B, B trzyma A) nie zwolni pamięci; potrzebny jest słaby wskaźnik lub jawne przerwanie cyklu."),
            list(
              "<strong>QObject parent</strong> — drzewo własności; dobre dla widgetów i obiektów o wspólnym czasie życia.",
              "<strong>QSharedPointer</strong> — współdzielona własność; uważaj na cykle.",
              "<strong>QWeakPointer</strong> — obserwacja bez przedłużania życia.",
              "<strong>QPointer</strong> — bezpieczny wskaźnik do QObject, zeruje się po zniszczeniu.",
              "<strong>std::unique_ptr</strong> — wyłączna własność poza drzewem QObject."
            ),
            h("Narzędzia"),
            p("AddressSanitizer wykrywa użycie po zwolnieniu, podwójne zwolnienie i przepełnienia. Valgrind Massif pokazuje profil sterty, a Heaptrack — alokacje w czasie. W Qt Creator możesz też analizować liczbę obiektów QObject w debuggerze. Na Windows pomocny bywa Application Verifier i Diagnostic Tools w Visual Studio."),
            note("Pamięć obrazów", "Obraz 4000×3000 w formacie 32-bit zajmuje około 48 MB, nawet jeśli plik na dysku ma 3 MB. Przed wczytaniem sprawdź rozmiar i skaluj do potrzebnego. Cache obrazów bez limitu to częsta przyczyna wysokiego zużycia pamięci."),
            tip("Mierz szczyt, nie tylko średnią", "Aplikacja może średnio zużywać 200 MB, a przy imporcie skakać do 2 GB. Monitoruj szczyt i czas trwania alokacji. Użytkownik odczuje właśnie szczyt, nie średnią."),
            warn("Nie mieszaj własności QObject i inteligentnych wskaźników bez jasnej zasady. Obiekt z rodzicem i jednocześnie w unique_ptr zostanie zniszczony dwa razy albo w nieoczekiwanym momencie. Wybierz jednego właściciela."),
            exercise("Polowanie na wyciek", "Dodaj do aplikacji funkcję tworzącą obiekty QObject bez rodzica w pętli. Uruchom ją pod AddressSanitizer lub Valgrind i znajdź miejsce alokacji. Następnie napraw własność i powtórz pomiar.", "Narzędzie wskazuje konkretną alokację", "Poprawka usuwa wyciek", "Brak podwójnego zwolnienia")
          ]),
          l("v9-04", "Logowanie i debugowanie", 55, 60, "Kategorie, poziomy, asercje i diagnostyka, którą można wysłać użytkownikowi.", [
            lead("Dobre logowanie odpowiada na pytanie „co się stało?” bez debuggera i bez zgadywania. Złe logowanie zaśmieca konsolę, spowalnia aplikację i ujawnia dane, których nie powinno być w plikach."),
            p("Qt ma własny system logowania z kategoriami i poziomami. <code>qCDebug</code> i <code>qCInfo</code> można włączać i wyłączać przez reguły środowiskowe, a <code>qCWarning</code> i <code>qCCritical</code> powinny być zarezerwowane dla sytuacji naprawdę istotnych. Kategorie pozwalają oddzielić log sieci, modelu, UI i bazy."),
            code("C++", "kategoria logowania", `Q_LOGGING_CATEGORY(netLog, "app.net")
Q_LOGGING_CATEGORY(uiLog, "app.ui")

void KlientApi::wyslij(const QUrl &url)
{
    qCDebug(netLog) << "GET" << url.toString();
    // ...
}

// Włączenie tylko kategorii sieci:
// QT_LOGGING_RULES="app.net.debug=true;app.ui.debug=false"`),
            h("Asercje i niezmienniki"),
            p("<code>Q_ASSERT</code> dokumentuje założenie, które musi być prawdziwe w buildzie debug. Nie zastępuje obsługi błędów wejścia użytkownika. <code>Q_ASSERT_X</code> pozwala dodać komunikat i lokalizację. W release asercje są wyłączone, więc nie mogą być jedynym mechanizmem walidacji."),
            code("C++", "asercja i log krytyczny", `void Model::ustawWiersz(int wiersz, const Dane &dane)
{
    Q_ASSERT_X(wiersz >= 0 && wiersz < m_dane.size(),
               Q_FUNC_INFO, "wiersz poza zakresem");
    m_dane[wiersz] = dane;
    emit dataChanged(index(wiersz, 0), index(wiersz, columnCount() - 1));
}

if (!plik.open(QIODevice::ReadOnly)) {
    qCCritical(uiLog) << "Nie można otworzyć pliku:" << plik.fileName()
                      << plik.errorString();
}`),
            h("Zbieranie informacji od użytkownika"),
            p("W aplikacji desktopowej warto zainstalować własny handler wiadomości, który zapisuje log do pliku z ograniczoną rotacją. Nie zapisuj danych osobowych, tokenów ani pełnych ścieżek, jeśli nie są potrzebne. Podczas zgłaszania błędu użytkownik powinien móc dołączyć plik logu jednym kliknięciem."),
            list(
              "<strong>qInstallMessageHandler</strong> — przechwycenie komunikatów Qt i własnych.",
              "<strong>Rotacja logów</strong> — ograniczenie rozmiaru i liczby plików.",
              "<strong>Poziom w release</strong> — warning i critical domyślnie; debug tylko na żądanie.",
              "<strong>Kontekst</strong> — identyfikator operacji, wersja aplikacji, platforma.",
              "<strong>Prywatność</strong> — redakcja sekretów i danych osobowych."
            ),
            note("qDebug w pętli", "Logowanie w gorącej pętli potrafi zdominować wydajność, zwłaszcza gdy konsola jest otwarta. Używaj kategorii i poziomów, a w kodzie produkcyjnym nie zostawiaj logów na każdą iterację."),
            tip("Nadaj błędom identyfikator", "Zamiast „wystąpił błąd” pokaż kod i krótki opis, a pełny log zapisz lokalnie. Użytkownik może podać kod w zgłoszeniu, a Ty masz punkt zaczepienia."),
            warn("Nie loguj haseł, tokenów, pełnych adresów URL z parametrami ani treści dokumentów. Logi często trafiają do zgłoszeń, chmury i kopii zapasowych. Traktuj je jak dane potencjalnie publiczne."),
            exercise("Diagnostyka pola", "Dodaj do aplikacji kategorie logowania dla sieci i UI oraz handler zapisujący log do pliku z rotacją. Uruchom ją z QT_LOGGING_RULES włączającym tylko sieć. Sprawdź, że plik nie rośnie bez końca i nie zawiera danych wrażliwych.", "Kategorie są niezależne", "Log ma rotację", "Dane wrażliwe są redagowane")
          ])
        ]
      }
    ],
    quiz: {
      title: "Sprawdzenie wiedzy: wydajność",
      questions: [
        { q: "Od czego powinna zacząć się optymalizacja?", options: ["Od przepisania kodu na assembly", "Od pomiaru i ustalenia baseline", "Od wyłączenia animacji", "Od zwiększenia liczby wątków"], answer: 1, explain: "Bez pomiaru nie wiadomo, gdzie jest wąskie gardło. Baseline pozwala ocenić, czy zmiana naprawdę pomogła." },
        { q: "Dlaczego processEvents w pętli nie jest dobrym rozwiązaniem?", options: ["Jest zbyt szybkie", "Powoduje ponowne wejście i nieprzewidywalny stan", "Nie istnieje w Qt", "Blokuje wszystkie wątki"], answer: 1, explain: "processEvents pozwala pętli obsłużyć zdarzenia w środku operacji, co może wywołać ten sam slot ponownie i zepsuć stan." },
        { q: "Co oznacza copy-on-write w QString?", options: ["Każda kopia od razu kopiuje dane", "Kopie współdzielą dane, dopóki jedna z nich nie zacznie pisać", "Stringi są zawsze tylko do odczytu", "Qt używa garbage collectora"], answer: 1, explain: "Implicit sharing współdzieli bufor, a rzeczywista kopia powstaje przy pierwszej modyfikacji." },
        { q: "Do czego służy qCDebug z kategorią?", options: ["Do wyświetlania okien debugowania", "Do logowania, które można filtrować przez QT_LOGGING_RULES", "Do tworzenia punktów przerwania", "Do kompilacji w trybie release"], answer: 1, explain: "Kategorie logowania pozwalają włączać i wyłączać wybrane obszary bez zmian w kodzie, przez reguły środowiskowe." }
      ]
    }
  });
})();
