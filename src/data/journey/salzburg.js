// Salzburg. Unit freetime (Freizeit & Hobbys): a concert evening, a programme, tickets.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "salzburg",
  title: "Konzertabend in Salzburg",
  setting: "A small concert hall near the Mozartplatz, Friday afternoon.",
  scenes: {
    start: [
      { say: "Salzburg. In Heddas Album steht: \"Freitagabend: Klavier und Gesang. Ich habe geweint, so schön war es.\" Heute ist wieder Freitag. Vor dem kleinen Konzertsaal hängt ein Programm." },
      { item: "salzburg-programm" },
      { ask: { q: "How long is the break?", o: ["10 minutes", "20 minutes", "45 minutes"], a: 1, x: "\"Pause (20 Minuten)\" is a break of 20 minutes." } },
      { say: "An der Kasse sitzt eine freundliche Frau." },
      { who: "Frau Hofer", de: "Grüß Gott! Wie kann ich helfen?", en: "Hello! How can I help?" },
      {
        choose: [
          { de: "Grüß Gott! Haben Sie noch Karten für heute Abend?", en: "Hello! Do you still have tickets for tonight?", ok: true },
          { de: "Grüß Gott! Haben noch Sie Karten für heute Abend?", en: "Hello! Do you still have tickets for tonight?", ok: false, why: "In a question the verb comes first and the subject follows right after it: Haben Sie noch Karten …?" },
        ],
      },
      { who: "Frau Hofer", de: "Ja, wir haben noch Karten. Wie viele möchten Sie?", en: "Yes, we still have tickets. How many would you like?" },
      {
        choose: [
          { de: "Zwei Karten, bitte. Eine ist für meinen Freund Milo.", en: "Two tickets, please. One is for my friend Milo.", ok: true },
          { de: "Zwei Karten, bitte. Eine ist für mein Freund Milo.", en: "Two tickets, please. One is for my friend Milo.", ok: false, why: "\"Für\" takes the accusative, and der Freund is masculine: für meinen Freund." },
          { de: "Zwei Karte, bitte. Eine ist für meinen Freund Milo.", en: "Two tickets, please. One is for my friend Milo.", ok: false, why: "After a number you need the plural: die Karte → die Karten, so \"zwei Karten\"." },
        ],
      },
      { who: "Frau Hofer", de: "Bitte sehr. Ihre Karten. Servus und viel Spaß!", en: "Here you are. Your tickets. See you, and enjoy yourselves!" },
      { item: "salzburg-karte" },
      { ask: { q: "What time does the concert start?", o: ["At 19:00", "At 19:30", "At 20:30"], a: 1, x: "\"Freitag, 19:30 Uhr\" is the start. The doors open earlier, at 19:00." } },
      { ask: { q: "What should you do with your phone?", o: ["Switch it off", "Show it at the door", "Leave it at the cash desk"], a: 0, x: "\"Bitte Handy ausschalten\": please switch off your phone." } },
      { say: "Am Abend wartet Milo vor dem Konzertsaal. Er hat einen Rucksack und ein breites Lächeln." },
      { who: "Milo", de: "Servus! Danke für die Karte! Ich liebe Klaviermusik. Spielst du ein Instrument?", en: "Hi! Thanks for the ticket! I love piano music. Do you play an instrument?" },
      {
        choose: [
          { de: "Ich spiele Gitarre, aber nicht sehr gut.", en: "I play guitar, but not very well.", ok: true },
          { de: "Ich mache Gitarre, aber nicht sehr gut.", en: "I make guitar, but not very well.", ok: false, why: "For music you say \"spielen\": Ich spiele Gitarre, Klavier, Geige. \"Machen\" would mean you build or do it." },
        ],
      },
      { who: "Milo", de: "Ich singe in einem Chor. Wir üben jeden Dienstag.", en: "I sing in a choir. We practise every Tuesday." },
      { ask: { q: "When does Milo's choir practise?", o: ["Every Tuesday", "Every Friday", "Every weekend"], a: 0 } },
      { say: "Der Abend ist wunderbar. Eine Sängerin singt \"Die Forelle\", und in der Pause essen Milo und du ein Stück Kuchen. Danach schreibst du Hedda eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute Abend war ich in einem Konzert.", "heute Abend war ich in ein Konzert.", "heute Abend war ich zu einem Konzert."], a: 0, x: "Being at an event takes in + dative: das Konzert → in einem Konzert." },
            { o: ["Eine Sängerin hat Lieder von Schubert gesungen.", "Eine Sängerin hat Lieder von Schubert gesungt.", "Eine Sängerin hat gesungen Lieder von Schubert."], a: 0, x: "\"Singen\" is irregular: gesungen. In the perfect tense the Partizip II goes to the end." },
            { o: ["Danach haben Milo und ich Kuchen gegessen.", "Danach Milo und ich haben Kuchen gegessen.", "Danach haben Milo und ich Kuchen essen."], a: 0, x: "The verb stays in second place: Danach (1) haben (2) Milo und ich … gegessen." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
