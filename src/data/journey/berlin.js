// Prolog and Berlin. Unit q3 (Zeit & Stadt): asking the way, platforms, the time.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "berlin",
  title: "Abfahrt in Berlin",
  setting: "Berlin Hauptbahnhof, eight in the morning.",
  ambience: "station",
  scenes: {
    start: [
      { say: "Berlin Hauptbahnhof, eight in the morning. In your bag: a new passport, €60 and an old photo album. Its first page holds a letter." },
      { item: "hedda-letter" },
      { ask: { q: "What did Hedda bet?", o: ["She could reach Lake Constance in 80 days", "She could visit 80 cities", "She could write 80 postcards"], a: 0 } },
      { say: "Under the first gap in the album, Hedda wrote two words: Weltzeituhr, Alexanderplatz. The World Clock. You need to get there." },
      { say: "There is an information desk by the escalators." },
      { who: "Herr Yilmaz", de: "Guten Morgen! Kann ich Ihnen helfen?", en: "Good morning! Can I help you?" },
      {
        choose: [
          { de: "Entschuldigung, wo ist der Alexanderplatz?", en: "Excuse me, where is Alexanderplatz?", ok: true },
          { de: "Wie spät ist der Alexanderplatz?", en: "How late is Alexanderplatz?", ok: false, why: "\"Wie spät ist es?\" asks for the time. To ask for a place, say \"Wo ist …?\"", go: "time" },
          { de: "Alexanderplatz. Wo?", en: "Alexanderplatz. Where?", ok: false, why: "He understands, but it sounds blunt. Start with \"Entschuldigung\" when you ask a stranger." },
        ],
      },
      { go: "sbahn" },
    ],
    time: [
      { who: "Herr Yilmaz", de: "Wie spät? Es ist acht Uhr. Der Alexanderplatz ist nicht spät!", en: "How late? It's eight o'clock. Alexanderplatz isn't late!" },
      { say: "He laughs. You try again." },
      { choose: [{ de: "Entschuldigung, wo ist der Alexanderplatz?", en: "Excuse me, where is Alexanderplatz?", ok: true }] },
      { go: "sbahn" },
    ],
    sbahn: [
      { who: "Herr Yilmaz", de: "Nehmen Sie die S-Bahn. Gleis 15, Richtung Ostkreuz.", en: "Take the S-Bahn. Platform 15, towards Ostkreuz." },
      { who: "Herr Yilmaz", de: "Drei Stationen. Dann sind Sie am Alexanderplatz.", en: "Three stops. Then you're at Alexanderplatz." },
      { ask: { q: "Which platform do you need?", o: ["Platform 5", "Platform 15", "Platform 50"], a: 1, x: "\"Gleis fünfzehn\" is platform 15." } },
      { say: "On the S-Bahn, a voice comes over the speakers." },
      { item: "berlin-announcement" },
      { ask: { q: "\"Bitte zurückbleiben!\" What should you do?", o: ["Get off now", "Stand back from the doors", "Show your ticket"], a: 1 } },
      { say: "Two more stops, then Alexanderplatz. The World Clock turns slowly in the square, with a city name on every side. A young man is taking photos of it." },
      { who: "Milo", de: "Servus! Machst du auch ein Foto?", en: "Hi! Are you taking a photo too?" },
      {
        choose: [
          { de: "Ja. Meine Tante war 1974 hier.", en: "Yes. My aunt was here in 1974.", ok: true },
          { de: "Ja, ich mache ein Foto für meine Tante.", en: "Yes, I'm taking a photo for my aunt.", ok: true },
        ],
      },
      { who: "Milo", de: "Cool! Ich bin Milo, aus Graz. Ich reise mit dem Zug durch Deutschland.", en: "Cool! I'm Milo, from Graz. I'm travelling through Germany by train." },
      { say: "Hedda's album says she posted her Berlin card at half past ten. You want to know the time." },
      {
        choose: [
          { de: "Entschuldigung, wie spät ist es?", en: "Excuse me, what time is it?", ok: true },
          { de: "Entschuldigung, wie viel Uhr hast du?", en: "Excuse me, how many clocks do you have?", ok: false, why: "\"Wie viel Uhr ist es?\" works. \"Wie viel Uhr hast du?\" asks how many clocks he owns." },
        ],
      },
      { who: "Milo", de: "Es ist halb zehn.", en: "It's half past nine." },
      { ask: { q: "What time is it?", o: ["10:30", "9:30", "10:00"], a: 1, x: "\"Halb zehn\" is half way to ten: 9:30. German counts towards the next hour." } },
      { who: "Milo", de: "Hast du Hunger? Die Currywurst hier ist super.", en: "Are you hungry? The currywurst here is great." },
      { item: "berlin-imbiss" },
      { ask: { q: "How much is a currywurst with chips?", o: ["€3.50", "€5.90", "€2.80"], a: 1 } },
      { who: "Verkäuferin", de: "Hallo! Was darf's sein?", en: "Hello! What can I get you?" },
      {
        choose: [
          { de: "Ich möchte eine Currywurst mit Pommes, bitte.", en: "I'd like a currywurst with chips, please.", ok: true },
          { de: "Ich bin eine Currywurst mit Pommes.", en: "I am a currywurst with chips.", ok: false, why: "\"Ich bin\" means \"I am\". To order, say \"Ich möchte …\" or \"Ich nehme …\"." },
        ],
      },
      { who: "Verkäuferin", de: "Gern. Das macht 5,90 Euro.", en: "Sure. That's €5.90." },
      { say: "You pay with a ten-euro note. She gives you your change and a receipt." },
      { item: "berlin-bon" },
      { ask: { q: "How much change do you get back?", o: ["€5.90", "€4.10", "€4.90"], a: 1, x: "\"Zurück: 4,10\": ten euros minus 5,90." } },
      { effect: { money: -6 }, note: "Lunch at Alexanderplatz" },
      { who: "Milo", de: "Morgen fahre ich nach Hamburg. Vielleicht sehen wir uns!", en: "Tomorrow I'm going to Hamburg. Maybe we'll see each other!" },
      { say: "There is a post box by the clock. Time to write the first card for Hedda's album." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,", "Lieber Hedda,", "Liebes Hedda,"], a: 0, x: "Hedda is a woman, so \"Liebe\". \"Lieber\" is for a man." },
            { o: ["ich bin in Berlin!", "ich bin nach Berlin!", "ich bin im Berlin!"], a: 0, x: "Being in a city is \"in\": ich bin in Berlin. \"Nach\" is for going there." },
            { o: ["Die Weltzeituhr ist sehr schön.", "Der Weltzeituhr ist sehr schön.", "Das Weltzeituhr ist sehr schön."], a: 0, x: "die Uhr → die Weltzeituhr. A compound noun takes the gender of its last part." },
            { o: ["Morgen fahre ich weiter.", "Morgen ich fahre weiter.", "Morgen fahren ich weiter."], a: 0, x: "The verb comes second: Morgen (1) fahre (2) ich …" },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
