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
