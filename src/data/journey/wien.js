// Wien. Unit feelings (Gefühle): a Viennese coffee house, a grumpy waiter, how you feel.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "wien",
  title: "Im Kaffeehaus",
  setting: "An old Viennese coffee house with marble tables and a grumpy waiter.",
  scenes: {
    start: [
      { say: "Wien. In Heddas Album steht: \"Im Kaffeehaus saß ich drei Stunden, und niemand hat mich gestört. Ein Kaffeehaus ist ein Wohnzimmer für alle.\" Du suchst einen Tisch im Café Zentralblick. Der Ober kommt, aber er lächelt nicht." },
      { who: "Herr Kratochwil", de: "Ja, bitte? Setzen Sie sich, wohin Sie wollen. Aber nicht dort, das ist reserviert.", en: "Yes? Sit wherever you like. But not there, that's reserved." },
      { say: "Du setzt dich an einen Marmortisch am Fenster. Der Ober bringt die Karte." },
      { item: "wien-karte" },
      { ask: { q: "Which cake has apples?", o: ["Sachertorte", "Apfelstrudel", "Einspänner"], a: 1, x: "\"Apfel\" is apple. A strudel is a pastry roll." } },
      { ask: { q: "What do you get for free?", o: ["A glass of water", "A small cake", "A newspaper"], a: 0, x: "\"Ein Glas Wasser: gratis\". In Vienna a glass of water often comes with the coffee." } },
      { who: "Herr Kratochwil", de: "Na? Was darf's sein?", en: "Well? What will it be?" },
      {
        choose: [
          { de: "Guten Tag! Ich möchte eine Melange und ein Stück Apfelstrudel, bitte.", en: "Hello! I'd like a Melange and a piece of apple strudel, please.", ok: true },
          { de: "Ich möchte eine Melange und einen Stück Apfelstrudel, bitte.", en: "I'd like a Melange and a piece of apple strudel, please.", ok: false, why: "Only masculine nouns change to \"einen\". Stück is neuter (das Stück), so ein Stück." },
          { de: "Bring mir eine Melange und ein Stück Apfelstrudel!", en: "Bring me a Melange and a piece of apple strudel!", ok: false, why: "\"Bring\" is the du-form of a command, and it sounds rude to a waiter. Say \"Ich möchte …\" or \"Ich hätte gern …\"." },
        ],
      },
      { say: "Nach zwanzig Minuten bringt der Ober den Kaffee. Er sieht dich lange an." },
      { who: "Herr Kratochwil", de: "Na, wie geht's? Sie schauen nervös.", en: "Well, how are you? You look nervous." },
      {
        choose: [
          { de: "Mir geht es gut, danke. Ich bin nur ein bisschen nervös.", en: "I'm fine, thanks. I'm just a little nervous.", ok: true },
          { de: "Ich bin gut, danke. Ich habe nur ein bisschen nervös.", en: "I am good, thanks. I just have a bit nervous.", ok: false, why: "\"Ich bin gut\" means you are good at something. For how you feel, say \"Mir geht es gut\". And a feeling like \"nervös\" goes with sein: Ich bin nervös." },
          { de: "Es geht mir gut, danke. Ich bin nur ein bisschen nervös.", en: "I'm fine, thanks. I'm just a little nervous.", ok: true },
        ],
      },
      { who: "Herr Kratochwil", de: "Nervös? Hier doch nicht! Im Kaffeehaus darf man stundenlang sitzen. Das ist der Schmäh.", en: "Nervous? Not here! In a coffee house you may sit for hours. That's the charm of it. (\"Schmäh\" is Viennese for a dry joke or trick.)" },
      { say: "Sein Gesicht bleibt ernst, aber seine Augen lachen. Der Strudel ist warm und süß. Am Ende fragt der Ober noch etwas." },
      { who: "Herr Kratochwil", de: "Wollen Sie ein Sackerl für den Rest?", en: "Would you like a Sackerl for the rest?" },
      { ask: { q: "What is a \"Sackerl\"?", o: ["A fork", "A bag", "A receipt"], a: 1, x: "In Austria a \"Sackerl\" is a small bag. In Germany people say \"Tüte\"." } },
      { effect: { money: -11 }, note: "Melange and apple strudel" },
      { say: "Du gehst glücklich aus dem Café. Zeit für eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["ich war heute in einem Wiener Kaffeehaus.", "ich war heute in ein Wiener Kaffeehaus.", "ich war heute in einen Wiener Kaffeehaus."], a: 0, x: "Where you were takes the dative: das Kaffeehaus → in einem Kaffeehaus." },
            { o: ["Der Ober war nicht freundlich, aber ich war glücklich.", "Der Ober hat nicht freundlich, aber ich war glücklich.", "Der Ober war nicht freundlich, aber ich war glücklichen."], a: 0, x: "A feeling or a quality goes with sein, and after sein the adjective has no ending: war glücklich." },
            { o: ["Der Apfelstrudel hat sehr gut geschmeckt.", "Der Apfelstrudel hat sehr gut schmecken.", "Der Apfelstrudel ist sehr gut geschmeckt."], a: 0, x: "\"Schmecken\" uses haben in the perfect tense: hat geschmeckt." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
