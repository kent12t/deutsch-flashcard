// Leipzig. Unit q2 (Essen & Leute): ordering in a café, paying.
export default {
  city: "leipzig",
  title: "Kuchen in Leipzig",
  setting: "Café Lindner, near the Thomaskirche in Leipzig.",
  scenes: {
    start: [
      { say: "Leipzig. Hedda's note for this city says: \"Café Lindner. Der beste Kuchen meines Lebens.\" The best cake of her life. The café is still there." },
      { who: "Herr Petzold", de: "Guten Tag! Möchten Sie die Speisekarte?", en: "Good afternoon! Would you like the menu?" },
      {
        choose: [
          { de: "Ja, gern. Danke!", en: "Yes, please. Thanks!", ok: true },
          { de: "Ja, ich möchte die Karte essen.", en: "Yes, I'd like to eat the menu.", ok: false, why: "That means \"I'd like to eat the menu\". \"Ja, gern\" is enough." },
        ],
      },
      { item: "leipzig-menu" },
      { ask: { q: "Which of these is a drink?", o: ["Bienenstich", "Apfelsaft", "Leipziger Lerche"], a: 1 } },
      { who: "Herr Petzold", de: "Was möchten Sie trinken?", en: "What would you like to drink?" },
      {
        choose: [
          { de: "Einen Kaffee, bitte.", en: "A coffee, please.", ok: true },
          { de: "Ein Kaffee, bitte.", en: "A coffee, please.", ok: false, why: "Ordering, the drink is the object: der Kaffee → einen Kaffee." },
          { de: "Einen Tee, bitte.", en: "A tea, please.", ok: true },
        ],
      },
      { who: "Herr Petzold", de: "Und zu essen?", en: "And to eat?" },
      {
        choose: [
          { de: "Ich nehme eine Leipziger Lerche.", en: "I'll have a Leipziger Lerche.", ok: true },
          { de: "Ich nehme einen Leipziger Lerche.", en: "I'll have a Leipziger Lerche.", ok: false, why: "die Lerche → eine Lerche. Only masculine nouns change to \"einen\"." },
        ],
      },
      { say: "At the next table, an old man with a guitar case is humming. He looks at Hedda's album." },
      { who: "Herr Wolff", de: "Ist das Hedda? Hedda Lorenz?", en: "Is that Hedda? Hedda Lorenz?" },
      { who: "Herr Wolff", de: "Ich habe 1974 hier Gitarre gespielt. Sie hat immer dieses Lied gesungen.", en: "I played guitar here in 1974. She always sang this song." },
      { item: "leipzig-song" },
      { ask: { q: "In the song, what is too heavy?", o: ["The train", "The suitcase", "The heart"], a: 1, x: "\"Mein Koffer ist zu schwer\": my suitcase is too heavy." } },
      { ask: { q: "When does the train leave?", o: ["At eight", "At half past eight", "At night"], a: 0 } },
      { who: "Herr Petzold", de: "Zahlen Sie zusammen oder getrennt?", en: "Are you paying together or separately?" },
      { ask: { q: "What does \"zusammen oder getrennt\" mean?", o: ["Together or separately", "Cash or card", "Here or to go"], a: 0 } },
      {
        choose: [
          { de: "Zusammen, bitte. Ich lade Herrn Wolff ein.", en: "Together, please. I'm treating Mr Wolff.", effect: { money: -12 }, note: "You pay for two", go: "treat" },
          { de: "Getrennt, bitte.", en: "Separately, please.", effect: { money: -7 }, note: "You pay for your coffee and cake", go: "card" },
        ],
      },
    ],
    treat: [
      { who: "Herr Wolff", de: "Danke! Dann bekommen Sie einen Tipp von mir: Der Nachtzug nach München ist billig.", en: "Thanks! Then here's a tip from me: the night train to Munich is cheap." },
      { go: "card" },
    ],
    card: [
      { say: "Before you leave, Herr Wolff writes the song's title on a napkin for the album." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["ich bin im Café Lindner in Leipzig.", "ich bin in Café Lindner in Leipzig.", "ich bin am Café Lindner in Leipzig."], a: 0, x: "das Café → in dem Café → im Café." },
            { o: ["Ich esse eine Lerche und trinke einen Kaffee.", "Ich isst eine Lerche und trinke einen Kaffee.", "Ich esse eine Lerche und trinkt einen Kaffee."], a: 0, x: "With \"ich\" the verb ends in -e: ich esse, ich trinke." },
            { o: ["Herr Wolff singt noch dein Lied!", "Herr Wolff singen noch dein Lied!", "Herr Wolff singt noch deine Lied!"], a: 0, x: "er singt (he sings). das Lied is neuter: dein Lied." },
            { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] },
          ],
        },
      },
    ],
  },
};
