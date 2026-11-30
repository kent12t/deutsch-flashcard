// Innsbruck. Unit weather (Wetter): a weather report, a mountain day, changing plans.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "innsbruck",
  title: "Ein Tag auf dem Berg",
  setting: "The valley station of a mountain cable car above Innsbruck, a cold winter morning.",
  scenes: {
    start: [
      { say: "Innsbruck. Über der Stadt stehen die Berge, weiß und hoch. Hedda hat geschrieben: \"Ich bin mit der Seilbahn gefahren. Oben war es so still.\" Im Taxi hörst du das Radio." },
      { item: "innsbruck-radio" },
      { ask: { q: "When does it start to snow?", o: ["In the morning", "From 3 pm", "Tonight"], a: 1, x: "\"Ab 15 Uhr schneit es\": from 3 pm it snows." } },
      { ask: { q: "How cold is it on the mountain?", o: ["Minus 6 degrees", "Plus 8 degrees", "Zero degrees"], a: 0, x: "\"Minus 6 Grad\" on the mountain. In the valley it is 8 degrees." } },
      { ask: { q: "Which month is it?", o: ["January", "June", "July"], a: 0, x: "\"Jänner\" is the Austrian word for \"Januar\"." } },
      { say: "An der Talstation hängt ein Schild." },
      { item: "innsbruck-schild" },
      { ask: { q: "When is the last ride down?", o: ["At 14:00", "At 16:30", "At 18:00"], a: 1, x: "\"Letzte Fahrt bergab: 16:30\": the last ride down is at 16:30." } },
      { who: "Frau Gruber", de: "Grüß Gott! Am Nachmittag schneit es. Fahren Sie am besten gleich hinauf.", en: "Hello! It snows in the afternoon. It's best to go up right away." },
      {
        choose: [
          { de: "Gut, dann fahre ich jetzt hinauf.", en: "Good, then I'll go up now.", ok: true },
          { de: "Gut, dann ich fahre jetzt hinauf.", en: "Good, then I'll go up now.", ok: false, why: "The verb stays in second place: Dann (1) fahre (2) ich jetzt hinauf." },
          { de: "Gut, dann hinauffahre ich jetzt.", en: "Good, then I'll go up now.", ok: false, why: "\"Hinauffahren\" is a separable verb. In a main clause it splits: ich fahre … hinauf." },
        ],
      },
      { say: "Oben ist es klar und sehr kalt. Der Wind ist stark. Du siehst die ganze Stadt und die Wolken, die langsam näher kommen. Dann kommt ein Mitarbeiter der Bahn." },
      { who: "Herr Pichler", de: "Achtung! Es schneit früher als im Radio. Die letzte Bahn nach unten fährt in zwanzig Minuten.", en: "Attention! It's snowing earlier than on the radio. The last cable car down leaves in twenty minutes." },
      {
        choose: [
          { de: "Danke! Ich gehe sofort zur Bahn.", en: "Thanks! I'll go to the cable car right away.", ok: true },
          { de: "Danke! Ich gehe sofort zu die Bahn.", en: "Thanks! I'll go to the cable car right away.", ok: false, why: "\"Zu\" always takes the dative: die Bahn → zu der Bahn → zur Bahn." },
          { de: "Danke! Ich bleibe noch eine Stunde hier oben.", en: "Thanks! I'll stay up here another hour.", ok: false, why: "He said the last ride down leaves \"in zwanzig Minuten\". Staying an hour means you miss it and have to walk down through the snow.", go: "stay" },
        ],
      },
      { go: "card" },
    ],
    stay: [
      { say: "Die Bahn fährt ohne dich. Es schneit stark, und du gehst langsam zu Fuß ins Tal. Du kommst spät und sehr nass an." },
      { effect: { days: 1 }, note: "You walk down in the snow" },
      { go: "card" },
    ],
    card: [
      { say: "Im warmen Hotelzimmer schreibst du Hedda eine Karte. Draußen schneit es immer noch." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute war ich auf dem Berg.", "heute war ich auf den Berg.", "heute war ich auf der Berg."], a: 0, x: "Where you were takes the dative: der Berg → auf dem Berg." },
            { o: ["Es war kalt und windig, aber die Sonne hat geschienen.", "Es war kalt und windig, aber die Sonne ist geschienen.", "Es war kalt und windig, aber die Sonne hat scheinen."], a: 0, x: "\"Scheinen\" uses haben in the perfect tense: hat geschienen." },
            { o: ["Am Nachmittag hat es geschneit.", "Am Nachmittag es hat geschneit.", "Am Nachmittag hat es geschneien."], a: 0, x: "The verb stays in second place, and \"schneien\" becomes geschneit." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
