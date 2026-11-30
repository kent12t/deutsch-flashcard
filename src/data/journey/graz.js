// Graz. Unit career (Beruf & Karriere): Milo's home town, his studies and plans, his mother's market stall.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "graz",
  title: "Milos Heimatstadt",
  setting: "Graz, on the Schlossberg and at the market, with Milo as a guide.",
  scenes: {
    start: [
      { say: "Graz. Auf dem Bahnsteig wartet Milo. Er ist schon zwei Tage hier und freut sich sehr." },
      { who: "Milo", de: "Servus und willkommen in Graz! Das ist meine Stadt. Ich zeige dir alles.", en: "Hi and welcome to Graz! This is my city. I'll show you everything." },
      { who: "Milo", de: "Ich studiere Informatik, im vierten Semester. Am Wochenende arbeite ich in einem Café.", en: "I study computer science, in my fourth semester. At the weekend I work in a café." },
      {
        choose: [
          { de: "Und was möchtest du später werden?", en: "And what would you like to become later?", ok: true },
          { de: "Und was möchtest du später sein?", en: "And what would you like to be later?", ok: false, why: "For a future job, \"werden\" (to become) is the verb: Was möchtest du werden? \"Sein\" is for what you are now." },
        ],
      },
      { who: "Milo", de: "Ich möchte Software entwickeln. Im Sommer habe ich ein Praktikum gemacht. Es war stressig, aber ich habe viel Erfahrung bekommen.", en: "I'd like to develop software. In the summer I did an internship. It was stressful, but I got a lot of experience." },
      { say: "Milo holt sein Handy aus der Tasche und zeigt dir seinen Lebenslauf. Er schreibt gerade eine Bewerbung." },
      { item: "graz-lebenslauf" },
      { ask: { q: "In which semester is Milo?", o: ["The second", "The fourth", "The sixth"], a: 1, x: "\"4. Semester\" is the fourth semester." } },
      { ask: { q: "Where did Milo do his internship?", o: ["In a café", "At a software company", "At a university"], a: 1 } },
      { who: "Milo", de: "Und du? Hast du einen Job?", en: "And you? Do you have a job?" },
      {
        choose: [
          { de: "Ich arbeite im Büro, aber ich möchte mehr reisen.", en: "I work in an office, but I'd like to travel more.", ok: true },
          { de: "Ich arbeite in Büro, aber ich möchte mehr reisen.", en: "I work in office, but I'd like to travel more.", ok: false, why: "A noun needs its article: das Büro → in dem Büro → im Büro. German says \"im Büro\", not \"in Büro\"." },
        ],
      },
      { say: "Ihr geht durch die Altstadt zum Markt. Milo bleibt an einem Stand stehen. Eine Frau winkt." },
      { item: "graz-markt" },
      { ask: { q: "Which word means \"tomatoes\" in Austria?", o: ["Marillen", "Paradeiser", "Erdäpfel"], a: 1, x: "\"Paradeiser\" are tomatoes. Marillen are apricots, Erdäpfel are potatoes." } },
      { who: "Milo", de: "Das ist meine Mutter. Sie ist selbstständig und verkauft Gemüse.", en: "That's my mother. She is self-employed and sells vegetables." },
      { ask: { q: "What does Milo's mother do?", o: ["She works for a company", "She is self-employed", "She is unemployed"], a: 1, x: "\"Selbstständig\" means working for yourself." } },
      { who: "Frau Steiner", de: "Grüß Gott! Milo hat schon viel von Ihnen erzählt. Was darf es sein?", en: "Hello! Milo has told me a lot about you. What can I get you?" },
      {
        choose: [
          { de: "Grüß Gott, Frau Steiner! Ein Kilo Paradeiser, bitte.", en: "Hello, Mrs Steiner! A kilo of tomatoes, please.", ok: true },
          { de: "Grüß Gott, Frau Steiner! Eine Kilo Paradeiser, bitte.", en: "Hello, Mrs Steiner! A kilo of tomatoes, please.", ok: false, why: "It is das Kilo (neuter), so \"ein Kilo\"." },
        ],
      },
      { effect: { money: -3 }, note: "A kilo of Paradeiser" },
      { say: "Frau Steiner gibt dir noch eine Marille dazu. Auf der Bank unter den Bäumen schreibst du Hedda eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute hat Milo mir seine Heimatstadt gezeigt.", "heute hat Milo mich seine Heimatstadt gezeigt.", "heute hat Milo mir seine Heimatstadt zeigen."], a: 0, x: "\"Zeigen\" takes the person in the dative: mir. The perfect tense ends with gezeigt." },
            { o: ["Er studiert Informatik und möchte Entwickler werden.", "Er studiert Informatik und möchte Entwickler sein.", "Er studieren Informatik und möchte Entwickler werden."], a: 0, x: "With er the verb ends in -t: er studiert. A future job takes werden." },
            { o: ["Seine Mutter ist selbstständig und verkauft Paradeiser.", "Seine Mutter ist selbstständig und verkaufen Paradeiser.", "Seine Mutter sind selbstständig und verkauft Paradeiser."], a: 0, x: "Seine Mutter is singular, so \"ist\" and \"verkauft\"." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
