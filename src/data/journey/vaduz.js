// Vaduz (Liechtenstein). Unit society (Gesellschaft): the smallest stop, a post office famous for stamps.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "vaduz",
  title: "Briefmarken aus Vaduz",
  setting: "The post office in Vaduz, Liechtenstein, a very small country.",
  scenes: {
    start: [
      { say: "Vaduz. Liechtenstein ist das kleinste Land auf deiner Reise: nur etwa 40.000 Einwohner. Hedda hat geschrieben: \"Ich habe hier eine Briefmarke gekauft, die schöner war als jede Karte.\" Du gehst zur Post. An der Wand hängt ein Plakat." },
      { item: "vaduz-plakat" },
      { ask: { q: "Since when has Liechtenstein issued its own stamps?", o: ["Since 1912", "Since 1974", "Since 1999"], a: 0 } },
      { ask: { q: "What can you buy at the counter, besides stamps?", o: ["Collector's sets", "Train tickets", "Newspapers"], a: 0, x: "\"Sammelhefte\" are collectors' booklets." } },
      { who: "Herr Marxer", de: "Grüß Gott! Was kann ich für Sie tun?", en: "Hello! What can I do for you?" },
      {
        choose: [
          { de: "Ich hätte gern drei Briefmarken. Die Karten sind für meine Großtante.", en: "I'd like three stamps. The cards are for my great-aunt.", ok: true },
          { de: "Ich hätte gern drei Briefmarken. Die Karten sind für meiner Großtante.", en: "I'd like three stamps. The cards are for my great-aunt.", ok: false, why: "\"Für\" takes the accusative. For a feminine noun that is \"meine\": für meine Großtante." },
        ],
      },
      { who: "Herr Marxer", de: "Sehr gern. Unsere Briefmarken sind berühmt. Viele Sammler kommen extra aus dem Ausland.", en: "Gladly. Our stamps are famous. Many collectors come from abroad just for them." },
      {
        choose: [
          { de: "Wo werden die Briefmarken gedruckt?", en: "Where are the stamps printed?", ok: true },
          { de: "Wo sind die Briefmarken gedruckt?", en: "Where are the stamps printed?", ok: false, why: "The passive uses \"werden\" + Partizip II: werden … gedruckt. \"Sind gedruckt\" describes a state, not the action." },
          { de: "Wo werden die Briefmarken drucken?", en: "Where are the stamps print?", ok: false, why: "In the passive the main verb is a Partizip II, not an infinitive: werden … gedruckt." },
        ],
      },
      { who: "Herr Marxer", de: "Hier in der Nähe, aber ich verrate nicht, wo. Und noch eine Frage: Manche sagen, ein so kleines Land kann keine echte Demokratie sein. Was denken Sie?", en: "Close by, but I won't tell where. And another question: some say a country this small can't be a real democracy. What do you think?" },
      {
        choose: [
          { de: "Obwohl das Land klein ist, haben die Bürger viele Rechte.", en: "Although the country is small, the citizens have many rights.", ok: true },
          { de: "Obwohl ist das Land klein, haben die Bürger viele Rechte.", en: "Although the country is small, the citizens have many rights.", ok: false, why: "After \"obwohl\" the verb goes to the end: Obwohl das Land klein ist." },
          { de: "Obwohl das Land klein ist, die Bürger haben viele Rechte.", en: "Although the country is small, the citizens have many rights.", ok: false, why: "When a clause with \"obwohl\" comes first, it counts as position one, so the next verb comes right after it: …, haben die Bürger viele Rechte." },
        ],
      },
      { who: "Herr Marxer", de: "Genau. Wir haben einen Fürsten und ein Parlament. Das Parlament wird von den Bürgern gewählt, und die Regierung braucht eine Mehrheit.", en: "Exactly. We have a prince and a parliament. The parliament is elected by the citizens, and the government needs a majority." },
      { ask: { q: "Who elects the parliament?", o: ["The prince", "The citizens", "The government"], a: 1, x: "\"Wird von den Bürgern gewählt\": is elected by the citizens." } },
      { say: "Herr Marxer klebt die Marken auf deine Karten und stempelt sie. Dann schreibst du an Hedda." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute war ich im kleinsten Land auf meiner Reise.", "heute war ich im kleinste Land auf meiner Reise.", "heute war ich am kleinsten Land auf meiner Reise."], a: 0, x: "Superlative before a noun takes an ending, and \"in dem\" gives \"im\": im kleinsten Land." },
            { o: ["Es gibt einen Fürsten und ein Parlament, das von den Bürgern gewählt wird.", "Es gibt einen Fürsten und ein Parlament, die von den Bürgern gewählt wird.", "Es gibt einen Fürsten und ein Parlament, das von den Bürgern wird gewählt."], a: 0, x: "The relative pronoun agrees with \"das Parlament\", and the verbs go to the end: gewählt wird." },
            { o: ["Obwohl das Land klein ist, ist die Post berühmt.", "Obwohl ist das Land klein, ist die Post berühmt.", "Obwohl das Land klein ist, die Post ist berühmt."], a: 0, x: "After \"obwohl\" the verb goes to the end, and the main clause that follows starts with its verb." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
