// Köln. Unit home (Zuhause): rooms, furniture, living in a shared flat.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "koeln",
  title: "Zimmer in der WG",
  setting: "A shared flat (WG) on the fourth floor, with no lift.",
  scenes: {
    start: [
      { say: "Köln. Under the next gap in the album Hedda wrote: \"Utes Wohnung, vierter Stock. Kein Aufzug!\" Ute's granddaughter Jule lives there now with two flatmates. A flat share, or WG. Four floors of stairs later, the door opens." },
      { who: "Jule", de: "Hallo! Bist du Heddas Besuch?", en: "Hi! Are you Hedda's visitor?" },
      {
        choose: [
          { de: "Ja, hallo! Danke für das Zimmer.", en: "Yes, hi! Thanks for the room.", ok: true },
          { de: "Ja. Wie heißen Sie?", en: "Yes. What is your name?", ok: false, why: "Jule is young and says \"du\". In a flat share you say \"du\" and \"Wie heißt du?\". \"Sie\" would sound cold." },
        ],
      },
      { who: "Jule", de: "Ich bin Jule. Komm rein! Das ist die Küche. Hier essen wir alle zusammen.", en: "I'm Jule. Come in! This is the kitchen. We all eat here together." },
      {
        choose: [
          { de: "Und wo ist das Bad?", en: "And where is the bathroom?", ok: true },
          { de: "Und wo ist der Bad?", en: "And where is the bathroom?", ok: false, why: "It is das Bad (neuter). The article is part of the word, so learn them together: das Bad, das Zimmer, das Fenster." },
        ],
      },
      { who: "Jule", de: "Dein Zimmer ist oben, neben dem Bad.", en: "Your room is upstairs, next to the bathroom." },
      { ask: { q: "Where is your room?", o: ["Next to the kitchen", "Next to the bathroom", "Downstairs"], a: 1, x: "\"Neben dem Bad\" means next to the bathroom." } },
      { who: "Jule", de: "Im Zimmer sind ein Bett, ein Schrank und ein Regal. Das Fenster ist schön hell.", en: "In the room there's a bed, a wardrobe and a shelf. The window is nice and bright." },
      { ask: { q: "What is in the room?", o: ["A bed, a wardrobe and a shelf", "A sofa, a rug and a mirror", "A stove and a fridge"], a: 0 } },
      { say: "Back in the kitchen, a sheet of paper hangs on the fridge." },
      { item: "koeln-rules" },
      { ask: { q: "On which days is the rubbish collected?", o: ["Monday and Thursday", "Tuesday and Friday", "Saturday and Sunday"], a: 1, x: "\"Dienstag und Freitag\": Tuesday and Friday." } },
      { ask: { q: "From what time should it be quiet?", o: ["From 10 pm", "From 8 pm", "From midnight"], a: 0, x: "\"Ab 22 Uhr\" is from 10 pm, because German uses the 24-hour clock in writing." } },
      { who: "Jule", de: "Hast du Hunger? Im Kühlschrank ist Käse. Der Käse ist von Tim.", en: "Are you hungry? There's cheese in the fridge. The cheese is Tim's." },
      {
        choose: [
          { de: "Darf ich den Käse nehmen?", en: "May I take the cheese?", ok: true },
          { de: "Ich nehme den Käse.", en: "I'll take the cheese.", ok: false, why: "It's Tim's cheese, and the rules say not to take other people's food. In a shared flat you ask first: \"Darf ich … nehmen?\"" },
          { de: "Darf ich der Käse nehmen?", en: "May I take the cheese?", ok: false, why: "The cheese is the thing you take, so it's in the accusative: der Käse → den Käse." },
        ],
      },
      { who: "Jule", de: "Ja, klar! Tim ist nett. Wir kaufen zusammen ein: zehn Euro für die Woche, okay?", en: "Yes, sure! Tim is nice. We shop together: ten euros for the week, okay?" },
      { effect: { money: -10 }, note: "Your share of the weekly shopping" },
      { say: "From the kitchen window you can see over the roofs to the two towers of the cathedral. Jule gives you a pen. Time to write to Hedda." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["ich wohne in Köln in einer WG.", "ich wohne in Köln in eine WG.", "ich wohne in Köln in einem WG."], a: 0, x: "Where you live takes the dative: die WG → in einer WG." },
            { o: ["Mein Zimmer ist klein, aber gemütlich.", "Mein Zimmer sind klein, aber gemütlich.", "Mein Zimmer ist klein, aber gemütlichen."], a: 0, x: "Das Zimmer is singular, so \"ist\". After \"ist\" the adjective has no ending: gemütlich." },
            { o: ["Der Kühlschrank ist voll, aber der Käse ist von Tim.", "Der Kühlschrank ist voll, aber die Käse ist von Tim.", "Der Kühlschrank ist voll, aber der Käse sind von Tim."], a: 0, x: "der Käse is masculine and singular: \"der Käse ist\"." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
