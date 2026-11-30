// Things you pick up on the journey. They are written for the game, not real.
// kind: receipt | menu | ticket | announcement | newspaper | lyrics | letter | sign
// lines: [{ de, en, price?, total? }]. A receipt's `total` line gets a rule above it. An announcement is meant to be heard first (its lines speak).

export const ITEMS = {
  "hedda-letter": {
    kind: "letter",
    title: "Hedda's letter",
    from: "Hedda",
    lines: [
      { de: "Mein Liebes,", en: "My dear," },
      { de: "das ist mein Album. Ich bin 1974 mit dem Zug durch Europa gefahren.", en: "this is my album. In 1974 I travelled through Europe by train." },
      { de: "In jeder Stadt habe ich eine Postkarte geschrieben. Ein paar Karten fehlen.", en: "I wrote a postcard in every city. A few cards are missing." },
      { de: "Ich habe gewettet: in 80 Tagen von Berlin an den Bodensee. Ich habe verloren.", en: "I made a bet: from Berlin to Lake Constance in 80 days. I lost." },
      { de: "Schaffst du es? Schreib mir aus jeder Stadt eine Karte.", en: "Can you do it? Write me a card from every city." },
      { de: "Deine Hedda", en: "Your Hedda" },
    ],
  },
  "berlin-announcement": {
    kind: "announcement",
    title: "S-Bahn announcement",
    lines: [
      { de: "Nächster Halt: Friedrichstraße.", en: "Next stop: Friedrichstraße." },
      { de: "Ausstieg in Fahrtrichtung rechts.", en: "Exit on the right in the direction of travel." },
      { de: "Bitte zurückbleiben!", en: "Please stand back! (the doors are closing)" },
    ],
  },
  "berlin-imbiss": {
    kind: "menu",
    title: "Imbiss am Alex",
    lines: [
      { de: "Currywurst", en: "curry sausage", price: "3,50" },
      { de: "Currywurst mit Pommes", en: "curry sausage with chips", price: "5,90" },
      { de: "Pommes", en: "chips", price: "2,80" },
      { de: "Döner", en: "doner kebab", price: "6,50" },
      { de: "Wasser", en: "water", price: "1,50" },
      { de: "Cola", en: "cola", price: "2,20" },
    ],
  },
  "berlin-bon": {
    kind: "receipt",
    title: "Imbiss am Alex",
    from: "Vielen Dank und guten Appetit!",
    lines: [
      { de: "1 × Currywurst m. Pommes", en: "1 × currywurst with chips", price: "5,90" },
      { de: "Summe", en: "Total", price: "5,90", total: true },
      { de: "Gegeben bar", en: "Paid in cash", price: "10,00" },
      { de: "Zurück", en: "Change", price: "4,10" },
      { de: "inkl. 7 % MwSt.", en: "including 7% VAT", price: "0,39" },
    ],
  },
  "hamburg-photo": {
    kind: "letter",
    title: "The back of an old photo",
    from: "Greta",
    lines: [
      { de: "Hedda und ich am Hafen, Juni 1974.", en: "Hedda and me at the harbour, June 1974." },
      { de: "Mein Bruder Klaus hat das Foto gemacht.", en: "My brother Klaus took the photo." },
      { de: "Hedda hat die Fähre verpasst!", en: "Hedda missed the ferry!" },
    ],
  },
  "hamburg-ferry": {
    kind: "sign",
    title: "Hafenfähre Linie 62",
    lines: [
      { de: "Landungsbrücken → Finkenwerder", en: "Landungsbrücken → Finkenwerder" },
      { de: "Montag bis Freitag: alle 15 Minuten", en: "Monday to Friday: every 15 minutes" },
      { de: "Samstag und Sonntag: alle 30 Minuten", en: "Saturday and Sunday: every 30 minutes" },
      { de: "Fahrkarten am Automaten", en: "Tickets from the machine" },
    ],
  },
  "koeln-rules": {
    kind: "sign",
    title: "WG-Regeln, 4. Stock",
    lines: [
      { de: "Bad: bitte nicht länger als 15 Minuten.", en: "Bathroom: please no longer than 15 minutes." },
      { de: "Kühlschrank: Jeder hat ein Fach. Bitte nicht das Essen von anderen nehmen!", en: "Fridge: everyone has a shelf. Please don't take other people's food!" },
      { de: "Müll: Dienstag und Freitag.", en: "Rubbish: Tuesday and Friday." },
      { de: "Ab 22 Uhr: bitte leise.", en: "From 10 pm: please be quiet." },
      { de: "Miete: bis zum 3. des Monats.", en: "Rent: by the 3rd of the month." },
    ],
  },
  "frankfurt-announcement": {
    kind: "announcement",
    title: "Durchsage am Hauptbahnhof",
    lines: [
      { de: "Achtung am Gleis 7!", en: "Attention on platform 7!" },
      { de: "Der ICE 591 nach München hat voraussichtlich 45 Minuten Verspätung.", en: "The ICE 591 to Munich is expected to be 45 minutes late." },
      { de: "Grund ist eine Störung an der Strecke. Wir bitten um Entschuldigung.", en: "The reason is a fault on the line. We apologise." },
      { de: "Bitte beachten Sie: Der Zug fährt heute von Gleis 9.", en: "Please note: today the train leaves from platform 9." },
    ],
  },
  "frankfurt-ticket": {
    kind: "ticket",
    title: "Fahrkarte",
    from: "Frankfurt (Main) Hbf → München Hbf",
    lines: [
      { de: "Hinfahrt: ICE 591 · heute · ab 14:12", en: "Outward journey: ICE 591 · today · departs 14:12" },
      { de: "Wagen 25 · Platz 61 · Fenster", en: "Coach 25 · seat 61 · window" },
      { de: "2. Klasse · 1 Erwachsener", en: "2nd class · 1 adult" },
      { de: "Preis", en: "Price", price: "45,00" },
      { de: "Gilt nur am Reisetag.", en: "Valid only on the day of travel." },
    ],
  },
  "muenchen-paper": {
    kind: "newspaper",
    title: "Isar-Bote",
    from: "Lokales",
    lines: [
      { de: "Wochenmarkt: Honig im Angebot", en: "Weekly market: honey on offer" },
      { de: "Auf dem Markt am Isartor gibt es diese Woche Honig im Angebot: Ein Glas kostet 6,50 Euro, zwei Gläser kosten zusammen 10 Euro.", en: "At the market by the Isartor, honey is on offer this week: one jar costs €6.50, two jars cost €10 together." },
      { de: "Der Markt ist von Montag bis Samstag von 8 bis 18 Uhr geöffnet.", en: "The market is open from Monday to Saturday, 8 am to 6 pm." },
      { de: "Tüten kosten 20 Cent. Viele Kunden bringen eine eigene Tasche mit.", en: "Bags cost 20 cents. Many customers bring their own bag." },
    ],
  },
  "muenchen-bon": {
    kind: "receipt",
    title: "Honighof Bauer",
    from: "Vielen Dank! Bis nächste Woche!",
    lines: [
      { de: "2 × Honig 250 g (Angebot)", en: "2 × honey 250 g (special offer)", price: "10,00" },
      { de: "1 × Brezel", en: "1 × pretzel", price: "1,80" },
      { de: "Summe", en: "Total", price: "11,80", total: true },
      { de: "Gegeben bar", en: "Paid in cash", price: "20,00" },
      { de: "Zurück", en: "Change", price: "8,20" },
    ],
  },
  "salzburg-programm": {
    kind: "sign",
    title: "Abendkonzert: Lieder und Klavier",
    lines: [
      { de: "Servus! Grüß Gott! Willkommen in Salzburg.", en: "Hi! Hello! Welcome to Salzburg. (\"Servus\" is informal, \"Grüß Gott\" is polite. Both are common in Austria.)" },
      { de: "1. Mozart: Das Veilchen", en: "1. Mozart: The Violet" },
      { de: "2. Schubert: Die Forelle", en: "2. Schubert: The Trout" },
      { de: "Pause (20 Minuten)", en: "Break (20 minutes)" },
      { de: "3. Volkslieder aus Salzburg", en: "3. Folk songs from Salzburg" },
    ],
  },
  "salzburg-karte": {
    kind: "ticket",
    title: "Konzertkarte",
    from: "Abendkonzert · Klavier und Gesang",
    lines: [
      { de: "Freitag, 19:30 Uhr · Einlass ab 19:00", en: "Friday, 19:30 · doors open at 19:00" },
      { de: "Reihe 8 · Platz 12", en: "Row 8 · seat 12" },
      { de: "Preis", en: "Price", price: "28,00" },
      { de: "Bitte Handy ausschalten.", en: "Please switch off your phone." },
    ],
  },
  "wien-karte": {
    kind: "menu",
    title: "Café Zentralblick",
    lines: [
      { de: "Melange", en: "coffee with steamed milk and a little foam", price: "4,90" },
      { de: "Verlängerter", en: "a long, weaker black coffee", price: "4,20" },
      { de: "Einspänner", en: "strong coffee with whipped cream, in a glass", price: "5,40" },
      { de: "Sachertorte", en: "chocolate cake with apricot jam", price: "6,50" },
      { de: "Apfelstrudel", en: "apple strudel, a pastry roll", price: "5,80" },
      { de: "Ein Glas Wasser", en: "a glass of water", price: "gratis" },
    ],
  },
  "innsbruck-radio": {
    kind: "announcement",
    title: "Wetterbericht im Radio",
    lines: [
      { de: "Guten Morgen, Tirol! Hier ist der Wetterbericht für heute, den zwölften Jänner.", en: "Good morning, Tyrol! Here is today's weather report, for the twelfth of January. (\"Jänner\" is the Austrian word for \"Januar\".)" },
      { de: "Am Vormittag ist es sonnig, im Tal sind es acht Grad.", en: "In the morning it is sunny; in the valley it is eight degrees." },
      { de: "Ab 15 Uhr kommen Wolken, und es schneit.", en: "From 3 pm clouds come in and it snows." },
      { de: "Auf dem Berg ist es windig, minus sechs Grad. Bitte ziehen Sie warme Jacken an.", en: "On the mountain it is windy, minus six degrees. Please wear warm jackets." },
    ],
  },
  "innsbruck-schild": {
    kind: "sign",
    title: "Seilbahn Hochblick",
    lines: [
      { de: "Fahrten bergauf: alle 20 Minuten", en: "Rides up: every 20 minutes" },
      { de: "Letzte Fahrt bergab: 16:30", en: "Last ride down: 16:30" },
      { de: "Bei Sturm kann die Bahn früher stoppen.", en: "In a storm the cable car may stop earlier." },
      { de: "Bitte warme Kleidung mitnehmen.", en: "Please take warm clothing." },
    ],
  },
  "graz-lebenslauf": {
    kind: "letter",
    title: "Lebenslauf",
    from: "Milo Steiner",
    lines: [
      { de: "Name: Milo Steiner, geboren in Graz", en: "Name: Milo Steiner, born in Graz" },
      { de: "Ausbildung: Informatik, 4. Semester", en: "Education: computer science, 4th semester" },
      { de: "Praktikum: Softwarefirma, Juli bis August", en: "Internship: software company, July to August" },
      { de: "Sprachen: Deutsch, Englisch, ein bisschen Italienisch", en: "Languages: German, English, a little Italian" },
      { de: "Hobbys: Zug fahren, Chor", en: "Hobbies: train travel, choir" },
    ],
  },
  "graz-markt": {
    kind: "sign",
    title: "Marktstand Steiner",
    lines: [
      { de: "Paradeiser: 2,90 € pro Kilo", en: "Tomatoes: €2.90 per kilo (\"Paradeiser\" is Austrian; in Germany: \"Tomaten\")" },
      { de: "Erdäpfel: 1,80 € pro Kilo", en: "Potatoes: €1.80 per kilo (Austrian; in Germany: \"Kartoffeln\")" },
      { de: "Marillen: 4,50 € pro Kilo", en: "Apricots: €4.50 per kilo (Austrian; in Germany: \"Aprikosen\")" },
    ],
  },
  "zuerich-artikel": {
    kind: "newspaper",
    title: "Zürcher Abendbote",
    from: "14. Juni 1974",
    lines: [
      { de: "Allein mit dem Zug durch Europa", en: "Alone through Europe by train" },
      { de: "Die junge Hedda Lorenz will in 80 Tagen von Berlin an den Bodensee reisen. Gestern ist sie in Zürich angekommen.", en: "The young Hedda Lorenz wants to travel from Berlin to Lake Constance in 80 days. Yesterday she arrived in Zürich." },
      { de: "\"Ich habe kein Auto, nur einen Koffer und eine Kamera\", sagt sie. Sie reist mit dem Zug, und von jeder Stadt schickt sie eine Postkarte nach Hause.", en: "\"I have no car, just a suitcase and a camera\", she says. She travels by train, and from every city she sends a postcard home." },
      { de: "Warum sie das macht? Sie will beweisen, dass es möglich ist.", en: "Why does she do it? She wants to prove that it is possible." },
    ],
  },
  "basel-plakat": {
    kind: "sign",
    title: "Abstimmung am 28. September",
    lines: [
      { de: "Soll die Innenstadt autofrei werden?", en: "Should the city centre become car-free?" },
      { de: "JA: weniger Lärm, bessere Luft, mehr Platz für alle.", en: "YES: less noise, better air, more space for everyone." },
      { de: "NEIN: Die Geschäfte brauchen Kunden, die mit dem Auto kommen.", en: "NO: shops need customers who come by car." },
      { de: "Wählen dürfen alle Bürgerinnen und Bürger ab 18 Jahren.", en: "All citizens from 18 years old may vote." },
    ],
  },
  "bern-zeugnis": {
    kind: "letter",
    title: "Zeugnis",
    from: "Universität Bern, 1971",
    lines: [
      { de: "Hedda Lorenz hat im Studienjahr 1970/71 folgende Prüfungen bestanden:", en: "In the academic year 1970/71 Hedda Lorenz passed the following exams:" },
      { de: "Französisch: Note 6", en: "French: mark 6" },
      { de: "Italienisch: Note 5,5", en: "Italian: mark 5.5" },
      { de: "Linguistik: Note 5", en: "Linguistics: mark 5" },
    ],
  },
  "bern-vorlesung": {
    kind: "sign",
    title: "Vorlesungen heute",
    lines: [
      { de: "10:15 Einführung in die Linguistik · Raum 112", en: "10:15 Introduction to linguistics · room 112" },
      { de: "12:00 Mensa geöffnet", en: "12:00 canteen open" },
      { de: "14:00 Mehrsprachigkeit in der Schweiz · Raum 211", en: "14:00 Multilingualism in Switzerland · room 211" },
    ],
  },
  "luzern-durchsage": {
    kind: "announcement",
    title: "Durchsage an Bord",
    lines: [
      { de: "Willkommen an Bord des Dampfschiffs Seeblick!", en: "Welcome aboard the steamer Seeblick!" },
      { de: "Die Fahrt dauert eine Stunde und vierzig Minuten.", en: "The trip takes one hour and forty minutes." },
      { de: "Bitte trennen Sie Ihren Müll: Papier, Plastik und Glas gehören in verschiedene Behälter.", en: "Please separate your waste: paper, plastic and glass belong in different bins." },
      { de: "Das Wasser des Sees ist so sauber, dass man darin baden kann.", en: "The water of the lake is so clean that you can swim in it." },
    ],
  },
  "luzern-bericht": {
    kind: "newspaper",
    title: "Zentralschweizer Bote",
    from: "Umwelt",
    lines: [
      { de: "Gletscher verlieren jedes Jahr Eis", en: "Glaciers lose ice every year" },
      { de: "Die Temperaturen steigen, und die Gletscher in den Alpen schmelzen schneller als früher.", en: "Temperatures are rising and the glaciers in the Alps are melting faster than before." },
      { de: "Wissenschaftler fordern: Wir müssen mehr Energie sparen und erneuerbare Energie nutzen.", en: "Scientists demand: we must save more energy and use renewable energy." },
    ],
  },
  "bozen-schild": {
    kind: "sign",
    title: "Straßenschild",
    lines: [
      { de: "Laubengasse", en: "Laubengasse (arcade street)" },
      { de: "Via dei Portici", en: "Via dei Portici (the same street in Italian)" },
      { de: "Bozen · Bolzano", en: "Bozen · Bolzano (the town has two official names)" },
    ],
  },
  "bozen-brief": {
    kind: "letter",
    title: "Ein Brief, der nie ankam",
    from: "Paolo",
    lines: [
      { de: "Liebe Hedda,", en: "Dear Hedda," },
      { de: "du bist weitergereist, und ich bin hier geblieben. Ich war zu eifersüchtig, das tut mir leid.", en: "You travelled on, and I stayed here. I was too jealous, and I'm sorry." },
      { de: "Streit hilft uns nicht. Ich vertraue darauf, dass du eines Tages zurückkommst.", en: "Arguing doesn't help us. I trust that you will come back one day." },
      { de: "Bitte verzeih mir. Dein Paolo", en: "Please forgive me. Your Paolo" },
    ],
  },
  "vaduz-plakat": {
    kind: "sign",
    title: "Briefmarken aus Liechtenstein",
    lines: [
      { de: "Seit 1912 gibt Liechtenstein eigene Briefmarken heraus.", en: "Since 1912 Liechtenstein has issued its own stamps." },
      { de: "Postkarte nach Europa: 1,80 Franken", en: "Postcard to Europe: 1.80 francs" },
      { de: "Sammelhefte und Sondermarken am Schalter", en: "Collectors' booklets and special stamps at the counter" },
    ],
  },
  "luxemburg-anzeige": {
    kind: "sign",
    title: "Stellenanzeige",
    from: "Softwarehaus Moselblick",
    lines: [
      { de: "Wir suchen: Praktikum Softwareentwicklung (m/w/d)", en: "We are looking for: internship in software development (m/f/d)" },
      { de: "Dauer: sechs Monate", en: "Duration: six months" },
      { de: "Sie sprechen Deutsch und Französisch. Englisch ist von Vorteil.", en: "You speak German and French. English is a plus." },
      { de: "Bewerbung bitte mit Lebenslauf per E-Mail.", en: "Please apply by email with a CV." },
    ],
  },
  "konstanz-wette": {
    kind: "letter",
    title: "Der Wettschein",
    from: "Berlin, 3. Mai 1974",
    lines: [
      { de: "Ich, Hedda Lorenz, wette, dass ich in 80 Tagen vom Berliner Hauptbahnhof an den Bodensee komme.", en: "I, Hedda Lorenz, bet that I can get from Berlin Hauptbahnhof to Lake Constance in 80 days." },
      { de: "Wetteinsatz: ein Kuchen.", en: "Stake: a cake." },
      { de: "Zeugen: Klaus und Greta.", en: "Witnesses: Klaus and Greta." },
    ],
  },
  "leipzig-menu": {
    kind: "menu",
    title: "Café Lindner",
    lines: [
      { de: "Kaffee", en: "coffee", price: "2,90" },
      { de: "Tee", en: "tea", price: "2,50" },
      { de: "Heiße Schokolade", en: "hot chocolate", price: "3,40" },
      { de: "Apfelsaft", en: "apple juice", price: "2,70" },
      { de: "Leipziger Lerche", en: "Leipzig almond pastry", price: "3,20" },
      { de: "Bienenstich", en: "bee sting cake (almonds, cream)", price: "3,80" },
      { de: "Käsekuchen", en: "cheesecake", price: "3,60" },
    ],
  },
  "leipzig-bill": {
    kind: "receipt",
    title: "Café Lindner",
    from: "Tisch 4 · Es bediente Sie: Herr Petzold",
    lines: [
      { de: "1 × Kaffee", en: "1 × coffee", price: "2,90" },
      { de: "1 × Leipziger Lerche", en: "1 × Leipzig almond pastry", price: "3,20" },
      { de: "Summe", en: "Total", price: "6,10", total: true },
      { de: "inkl. MwSt.", en: "VAT included" },
    ],
  },
  "leipzig-bill-two": {
    kind: "receipt",
    title: "Café Lindner",
    from: "Tisch 4 · Es bediente Sie: Herr Petzold",
    lines: [
      { de: "1 × Kaffee", en: "1 × coffee", price: "2,90" },
      { de: "1 × Leipziger Lerche", en: "1 × Leipzig almond pastry", price: "3,20" },
      { de: "1 × Tee", en: "1 × tea", price: "2,50" },
      { de: "1 × Käsekuchen", en: "1 × cheesecake", price: "3,60" },
      { de: "Summe", en: "Total", price: "12,20", total: true },
      { de: "inkl. MwSt.", en: "VAT included" },
    ],
  },
  "leipzig-song": {
    kind: "lyrics",
    title: "Der Zug um acht",
    from: "Herr Wolff",
    lines: [
      { de: "Der Zug fährt ab um acht,", en: "The train leaves at eight," },
      { de: "ich habe nicht gut geschlafen.", en: "I didn't sleep well." },
      { de: "Mein Koffer ist zu schwer,", en: "My suitcase is too heavy," },
      { de: "mein Herz ist noch im Hafen.", en: "my heart is still in the harbour." },
      { de: "Fahr langsam, kleiner Zug,", en: "Go slowly, little train," },
      { de: "ich komme ja zurück.", en: "I am coming back, you know." },
    ],
  },
};
