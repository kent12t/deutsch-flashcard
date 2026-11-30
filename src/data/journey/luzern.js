// Luzern. Unit environment (Umwelt): a lake steamer, glaciers, clean water and waste.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "luzern",
  title: "Mit dem Dampfschiff",
  setting: "A paddle steamer on Lake Lucerne, with the mountains above the water.",
  scenes: {
    start: [
      { say: "Luzern. In Heddas Album klebt ein Bild vom See: \"Ich bin mit dem Dampfschiff gefahren. Der See war so blau, dass ich nicht glauben konnte, dass er echt war.\" Du steigst auf ein altes Dampfschiff. Aus den Lautsprechern kommt eine Durchsage." },
      { item: "luzern-durchsage" },
      { ask: { q: "How long does the trip take?", o: ["One hour and forty minutes", "Two hours and ten minutes", "Forty minutes"], a: 0 } },
      { ask: { q: "Why can you swim in the lake?", o: ["The water is clean", "The lake is warm in winter", "There are no boats"], a: 0, x: "\"So sauber, dass man darin baden kann\": so clean that you can bathe in it." } },
      { say: "Auf dem Deck steht ein älterer Mann mit einem Fernglas." },
      { who: "Herr Imhof", de: "Sehen Sie den Berg dort? Vor hundert Jahren war der Gletscher viel größer. Heute schmilzt er schnell, weil das Klima wärmer wird.", en: "Do you see that mountain there? A hundred years ago the glacier was much bigger. Today it is melting fast, because the climate is getting warmer." },
      { item: "luzern-bericht" },
      { ask: { q: "Why are the glaciers melting?", o: ["The climate is getting warmer", "There is less snow because of tourism", "The lakes are too full"], a: 0 } },
      {
        choose: [
          { de: "Was kann man gegen den Klimawandel tun?", en: "What can one do against climate change?", ok: true },
          { de: "Was kann man gegen der Klimawandel tun?", en: "What can one do against climate change?", ok: false, why: "\"Gegen\" always takes the accusative: der Klimawandel → gegen den Klimawandel." },
        ],
      },
      { who: "Herr Imhof", de: "Man kann Müll trennen, weniger Energie verbrauchen und mit dem Zug reisen. Hier in Luzern fahren viele Leute auch mit dem Velo.", en: "You can separate waste, use less energy and travel by train. Here in Lucerne many people also go by Velo. (\"Velo\" is the Swiss word for \"Fahrrad\", bicycle.)" },
      { ask: { q: "What is a \"Velo\"?", o: ["A bicycle", "A boat", "A mountain railway"], a: 0, x: "In Switzerland people say \"Velo\"; in Germany \"Fahrrad\"." } },
      {
        choose: [
          { de: "Das mache ich schon: Ich reise ja mit dem Zug!", en: "I already do that: I travel by train!", ok: true },
          { de: "Das mache ich schon: Ich reise ja mit der Zug!", en: "I already do that: I travel by train!", ok: false, why: "\"Mit\" takes the dative, and der Zug is masculine: mit dem Zug." },
        ],
      },
      { who: "Herr Imhof", de: "Sehr gut! Das Wasser im See ist sauber, weil das Abwasser seit vielen Jahren gereinigt wird. Das ist Umweltschutz.", en: "Very good! The water in the lake is clean because the wastewater has been treated for many years. That is environmental protection." },
      { say: "Als das Schiff anlegt, scheint die Sonne auf die Berge. Auf einer Bank am Ufer schreibst du Hedda eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute bin ich mit einem Dampfschiff über den See gefahren.", "heute habe ich mit einem Dampfschiff über den See gefahren.", "heute bin ich mit einem Dampfschiff über dem See gefahren."], a: 0, x: "\"Fahren\" is a motion verb, so the perfect uses sein. And \"über\" with movement across takes the accusative: über den See." },
            { o: ["Der Mann an Bord hat erklärt, dass die Gletscher schnell schmelzen.", "Der Mann an Bord hat erklärt, dass die Gletscher schmelzen schnell.", "Der Mann an Bord hat erklärt, dass schmelzen die Gletscher schnell."], a: 0, x: "After \"dass\" the conjugated verb goes to the end: dass die Gletscher schnell schmelzen." },
            { o: ["Das Wasser ist sauber, weil es gereinigt wird.", "Das Wasser ist sauber, weil es wird gereinigt.", "Das Wasser ist sauber, weil es gereinigt werden."], a: 0, x: "In a passive clause after \"weil\" the parts stand at the end, with the conjugated form last: gereinigt wird." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
