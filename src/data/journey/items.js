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
