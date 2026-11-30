// Bozen (Südtirol). Unit relationships (Beziehungen): a bilingual town, Hedda's first love.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "bozen",
  title: "Heddas erste Liebe",
  setting: "A café under the arcades of Bozen / Bolzano, a bilingual town.",
  scenes: {
    start: [
      { say: "Bozen. Auf dem Schild über der Gasse stehen zwei Namen: \"Laubengasse\" und \"Via dei Portici\". Hier sprechen die Leute Deutsch und Italienisch. In Heddas Album klebt nur ein Zettel: \"Café Ferrari. Fragt nach Paolo.\"" },
      { item: "bozen-schild" },
      { ask: { q: "What does \"Via dei Portici\" correspond to?", o: ["Laubengasse", "Hauptstraße", "Bahnhofstraße"], a: 0, x: "The same street has two names, one in each language: Laubengasse in German, Via dei Portici in Italian." } },
      { who: "Frau Ferrari", de: "Buongiorno! Oder: Guten Tag. Bei uns sagt man beides. Was darf ich Ihnen bringen?", en: "Buongiorno! Or: Guten Tag. We say both here. What can I bring you?" },
      { say: "Du erzählst ihr von Hedda und dem Zettel. Frau Ferrari lächelt und setzt sich zu dir." },
      { who: "Frau Ferrari", de: "Hedda! Paolo war mein Onkel. Hedda hat sich 1974 in ihn verliebt. Aber dann mussten sie sich trennen, weil sie weiterreisen wollte.", en: "Hedda! Paolo was my uncle. Hedda fell in love with him in 1974. But then they had to part, because she wanted to travel on." },
      {
        choose: [
          { de: "Das tut mir leid. Hat Paolo ihr später verziehen?", en: "I'm sorry. Did Paolo forgive her later?", ok: true },
          { de: "Das tut mir leid. Hat Paolo sie später verziehen?", en: "I'm sorry. Did Paolo forgive her later?", ok: false, why: "\"Verzeihen\" takes the dative for the person: Paolo hat ihr verziehen, not \"sie\"." },
        ],
      },
      { who: "Frau Ferrari", de: "Er konnte ihr nie böse sein. Aber geschrieben hat er ihr nur einmal. Diesen Brief hat Hedda nie bekommen.", en: "He was never able to stay angry with her. But he only wrote to her once. Hedda never got that letter." },
      { item: "bozen-brief" },
      { ask: { q: "What does Paolo ask Hedda to do?", o: ["Forgive him", "Come back to Bozen at once", "Write a postcard"], a: 0 } },
      { ask: { q: "What was Paolo's mistake, according to the letter?", o: ["He was jealous", "He lied to her", "He forgot her birthday"], a: 0, x: "\"Ich war zu eifersüchtig\": he was too jealous." } },
      { who: "Frau Ferrari", de: "Nehmen Sie den Brief mit. Geben Sie ihn Hedda, wenn Sie sie sehen. Vielleicht können die beiden sich noch versöhnen.", en: "Take the letter with you. Give it to Hedda when you see her. Maybe the two of them can still make up." },
      {
        choose: [
          { de: "Gern. Ich verspreche, dass ich ihr den Brief gebe.", en: "Gladly. I promise that I'll give her the letter.", ok: true },
          { de: "Gern. Ich verspreche, dass ich gebe ihr den Brief.", en: "Gladly. I promise that I'll give her the letter.", ok: false, why: "After \"dass\" the conjugated verb goes to the end: dass ich ihr den Brief gebe." },
        ],
      },
      { say: "Frau Ferrari bringt dir noch einen Espresso, \"un caffè\", und ein Stück Kuchen. Unter den Lauben schreibst du Hedda eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute habe ich erfahren, dass du dich in Paolo verliebt hast.", "heute habe ich erfahren, dass du hast dich in Paolo verliebt.", "heute habe ich erfahren, dass du dich zu Paolo verliebt hast."], a: 0, x: "After \"dass\" the verb goes to the end. The verb is \"sich verlieben in\" + accusative." },
            { o: ["Ihr habt euch getrennt, weil du weiterreisen wolltest.", "Ihr habt euch getrennt, weil du wolltest weiterreisen.", "Ihr habt euch getrennt, weil du weiterreist wolltest."], a: 0, x: "After \"weil\" the verbs go to the end, with the conjugated modal last: weiterreisen wolltest." },
            { o: ["Ich habe einen Brief von Paolo für dich.", "Ich habe einen Brief von Paolo zu dich.", "Ich habe einen Brief für Paolo von dir."], a: 0, x: "\"Für\" takes the accusative: für dich. The letter is from Paolo, for Hedda." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
