// Frankfurt. Unit travel (Reisen): delays, platforms, changing a ticket.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "frankfurt",
  title: "Verspätung in Frankfurt",
  setting: "Frankfurt Hauptbahnhof, a delayed train and a ticket to change.",
  scenes: {
    start: [
      { say: "Frankfurt Hauptbahnhof. Hedda hat hier 1974 ihren Anschluss verpasst und eine Nacht im Wartesaal geschlafen. Heute hast du einen Zug nach München. In der großen Halle hörst du eine Durchsage." },
      { item: "frankfurt-announcement" },
      { ask: { q: "How late is the train?", o: ["15 minutes", "45 minutes", "90 minutes"], a: 1, x: "\"45 Minuten Verspätung\": a delay of 45 minutes." } },
      { ask: { q: "Where does the train leave from today?", o: ["Platform 7", "Platform 9", "Platform 19"], a: 1, x: "\"Der Zug fährt heute von Gleis 9\": the platform has changed." } },
      { say: "Neben dir steht ein junger Mann mit einem großen Rucksack. Du kennst ihn." },
      { who: "Milo", de: "Servus! Wir sehen uns wieder! Ich habe meinen Anschluss verpasst. Hast du deinen Zug auch verpasst?", en: "Hi! We meet again! I've missed my connection. Did you miss your train too?" },
      {
        choose: [
          { de: "Nein, aber mein Zug hat Verspätung.", en: "No, but my train is delayed.", ok: true },
          { de: "Nein, aber mein Zug ist Verspätung.", en: "No, but my train is delay.", ok: false, why: "\"Verspätung\" is a noun. A train doesn't \"be\" a delay, it \"has\" one: Mein Zug hat Verspätung." },
        ],
      },
      { who: "Milo", de: "Geh doch zum Reisezentrum. Dort kannst du deine Fahrkarte umtauschen.", en: "Why don't you go to the travel centre? You can change your ticket there." },
      { say: "Im Reisezentrum wartest du zehn Minuten. Dann bist du dran." },
      { who: "Mitarbeiterin", de: "Guten Tag. Wie kann ich Ihnen helfen?", en: "Good afternoon. How can I help you?" },
      {
        choose: [
          { de: "Guten Tag. Ich möchte meine Fahrkarte umtauschen, bitte.", en: "Good afternoon. I'd like to change my ticket, please.", ok: true },
          { de: "Ich will meine Fahrkarte umtauschen.", en: "I want to change my ticket.", ok: false, why: "\"Ich will\" sounds demanding to a stranger. \"Ich möchte …\" is the polite way, and a greeting helps too." },
          { de: "Kann ich bekommen eine andere Fahrkarte?", en: "Can I get another ticket?", ok: false, why: "With a modal verb, the second verb goes to the end: Kann ich eine andere Fahrkarte bekommen?" },
        ],
      },
      { who: "Mitarbeiterin", de: "Zeigen Sie mir bitte Ihre Fahrkarte.", en: "Please show me your ticket." },
      { item: "frankfurt-ticket" },
      { ask: { q: "Which coach is your seat in?", o: ["Coach 5", "Coach 25", "Coach 61"], a: 1, x: "\"Wagen 25 · Platz 61\": coach 25, seat 61." } },
      { ask: { q: "When is the ticket valid?", o: ["For a whole week", "Only on the day of travel", "Only on weekends"], a: 1, x: "\"Gilt nur am Reisetag\": valid only on the day of travel." } },
      { who: "Mitarbeiterin", de: "Der ICE hat Verspätung. Deshalb gilt Ihre Fahrkarte auch für den nächsten Zug um 15:12 Uhr. Ihre Reservierung gilt dann aber nicht.", en: "The ICE is delayed. So your ticket is also valid for the next train at 15:12. But your seat reservation won't be valid then." },
      { ask: { q: "Is your seat reservation still valid on the next train?", o: ["Yes, for the same seat", "No, it isn't", "Only in first class"], a: 1, x: "\"Gilt dann aber nicht\" means it is not valid then." } },
      {
        choose: [
          { de: "Danke! Dann nehme ich den nächsten Zug.", en: "Thanks! Then I'll take the next train.", ok: true },
          { de: "Danke! Dann nehme ich den nächste Zug.", en: "Thanks! Then I'll take the next train.", ok: false, why: "Zug is masculine, and the thing you take is in the accusative: den nächsten Zug. After \"den\", the adjective ends in -en." },
        ],
      },
      { effect: { days: 1 }, note: "You wait for the next connection" },
      { say: "Du hast Zeit bis zum nächsten Zug. Milo hat einen Kaffee für dich gekauft. Vom Fenster im Café siehst du die große Halle. Zeit für eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["mein Zug hat heute Verspätung.", "mein Zug ist heute Verspätung.", "mein Zug hat heute verspätet."], a: 0, x: "\"Verspätung\" is a noun: Der Zug hat Verspätung." },
            { o: ["Ich habe fast eine Stunde im Bahnhof gewartet.", "Ich bin fast eine Stunde im Bahnhof gewartet.", "Ich habe fast eine Stunde im Bahnhof warten."], a: 0, x: "The perfect tense with \"warten\" uses haben + Partizip II at the end: habe … gewartet." },
            { o: ["Zum Glück habe ich Milo getroffen.", "Zum Glück ich habe Milo getroffen.", "Zum Glück habe ich Milo treffen."], a: 0, x: "The verb stays in second place: Zum Glück (1) habe (2) ich Milo getroffen." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
