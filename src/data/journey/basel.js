// Basel. Unit society (Gesellschaft): three countries in one city, a debate at a dinner table.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "basel",
  title: "Drei Länder, eine Meinung",
  setting: "A dinner table in Basel, a few minutes from Germany and France.",
  scenes: {
    start: [
      { say: "Basel. In Heddas Album steht: \"Hier habe ich in drei Ländern zu Mittag gegessen, ohne den Zug zu nehmen.\" Das geht noch heute, denn die Stadt liegt direkt am Dreiländereck. Abends bist du bei Familie Keller eingeladen. An der Wand hängt ein Plakat." },
      { item: "basel-plakat" },
      { ask: { q: "What is the vote about?", o: ["A car-free city centre", "A new football stadium", "Higher taxes"], a: 0, x: "\"Soll die Innenstadt autofrei werden?\": should the city centre become car-free?" } },
      { ask: { q: "Who may vote?", o: ["Everyone over 18 who lives here", "Only people born in Basel", "Only car owners"], a: 0, x: "The poster says citizens from 18 years old. In Switzerland the right to vote is tied to citizenship." } },
      { who: "Frau Keller", de: "Willkommen! Bei uns sind drei Länder nur wenige Minuten entfernt: die Schweiz, Deutschland und Frankreich.", en: "Welcome! With us, three countries are only a few minutes away: Switzerland, Germany and France." },
      { who: "Herr Keller", de: "Und am Tisch diskutieren wir immer über Politik. Wie finden Sie die Abstimmung am Sonntag?", en: "And at the table we always discuss politics. What do you think of the vote on Sunday?" },
      {
        choose: [
          { de: "Ich finde, dass die Innenstadt autofrei werden sollte.", en: "I think the city centre should become car-free.", ok: true },
          { de: "Ich finde, dass die Innenstadt sollte autofrei werden.", en: "I think the city centre should become car-free.", ok: false, why: "After \"dass\" the verbs go to the end, with the modal verb last: … autofrei werden sollte." },
          { de: "Ich bin Meinung, dass die Innenstadt autofrei werden sollte.", en: "I am opinion that the city centre should become car-free.", ok: false, why: "The fixed phrase is \"Ich bin der Meinung, dass …\". The noun needs its article, and it stands in the genitive: der Meinung." },
        ],
      },
      { who: "Herr Keller", de: "Das sehe ich anders. Die Geschäfte brauchen Kunden, die mit dem Auto kommen.", en: "I see that differently. Shops need customers who come by car." },
      {
        choose: [
          { de: "Da haben Sie recht, aber ich sehe das anders.", en: "You have a point, but I see it differently.", ok: true },
          { de: "Das ist falsch! Sie verstehen nichts davon!", en: "That's wrong! You understand nothing about it!", ok: false, why: "In a debate you disagree with the argument, not the person. Phrases like \"Das sehe ich anders\" or \"Da bin ich nicht sicher\" keep the table friendly." },
        ],
      },
      { ask: { q: "What is Herr Keller's argument against the vote?", o: ["Shops need customers who drive", "The trams are too slow", "The air is already clean"], a: 0 } },
      { who: "Frau Keller", de: "Genug Politik! Das Essen wird kalt. Bitte, bedienen Sie sich!", en: "Enough politics! The food is getting cold. Please, help yourself!" },
      { who: "Frau Keller", de: "Und wenn es Ihnen schmeckt, sagen Sie einfach \"Merci vielmal\".", en: "And if you like it, just say \"Merci vielmal\". (Swiss German for \"Vielen Dank\", with a French \"merci\".)" },
      { say: "Nach dem Essen sitzt ihr noch lange am Tisch. Später, im Gästezimmer, schreibst du Hedda eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute Abend habe ich mit einer Familie über Politik diskutiert.", "heute Abend habe ich mit eine Familie über Politik diskutiert.", "heute Abend habe ich mit einer Familie über Politik diskutieren."], a: 0, x: "\"Mit\" takes the dative: die Familie → mit einer Familie. The perfect tense ends with diskutiert." },
            { o: ["Man darf wählen, wenn man 18 Jahre alt ist.", "Man darf wählen, wenn man ist 18 Jahre alt.", "Man darf wählen, wenn man 18 Jahre alt sein."], a: 0, x: "After \"wenn\" the conjugated verb goes to the end: wenn man 18 Jahre alt ist." },
            { o: ["Von hier aus kann man in zehn Minuten nach Deutschland und Frankreich fahren.", "Von hier aus kann man in zehn Minuten zu Deutschland und Frankreich fahren.", "Von hier aus kann man in zehn Minuten in Deutschland und Frankreich fahren."], a: 0, x: "Countries without an article take \"nach\" for the direction: nach Deutschland, nach Frankreich." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
