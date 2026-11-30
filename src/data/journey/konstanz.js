// Konstanz: the finale. Hedda in person, your postcards read back, two endings. See docs/journey.md.
// Uses the nodes { recall: { n } } (Hedda reads lines from your own postcards)
// and { if, go } (jump when the condition holds, otherwise carry on).
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "konstanz",
  title: "Seestraße 4",
  setting: "A house on the lakeshore of Konstanz, with a bell that says Lorenz.",
  scenes: {
    start: [
      { say: "Konstanz am Bodensee. Der See glitzert, und in der Ferne sieht man die Berge der Schweiz. Seestraße 4: ein kleines Haus mit grünen Fensterläden. An der Klingel steht ein Name: Lorenz. Du hast ein Album unter dem Arm und eine Menge Postkarten im Gepäck. Du klingelst." },
      { say: "Die Tür geht auf. Eine alte Frau mit wachen Augen sieht dich an, dann das Album. Sie sagt eine Weile nichts." },
      { who: "Hedda", de: "Ach, da bist du. Komm herein! Der Kaffee ist schon fertig.", en: "Oh, there you are. Come in! The coffee is ready." },
      {
        choose: [
          { de: "Guten Tag, Hedda! Ich bringe dein Album zurück.", en: "Hello, Hedda! I'm bringing your album back.", ok: true },
          { de: "Guten Tag, Hedda! Ich bringe zurück dein Album.", en: "Hello, Hedda! I'm bringing back your album.", ok: false, why: "\"Zurückbringen\" is separable. In a main clause the prefix goes to the end: Ich bringe dein Album zurück." },
        ],
      },
      { say: "In der Küche liegen schon die Postkarten, die du ihr geschickt hast, in einem Stapel auf dem Tisch. Hedda setzt ihre Brille auf." },
      { who: "Hedda", de: "Ich habe jede Karte gelesen, viele sogar zweimal. Hör zu:", en: "I've read every card, many even twice. Listen:" },
      { recall: { n: 3 } },
      { who: "Hedda", de: "Das hast du geschrieben. So habe ich die Städte noch nie gesehen. Du hast mir meine Reise zurückgegeben.", en: "You wrote that. I've never seen the cities that way. You've given me my journey back." },
      { item: "konstanz-wette" },
      { ask: { q: "What was the stake of the bet?", o: ["A cake", "A train ticket", "A hundred marks"], a: 0, x: "\"Wetteinsatz: ein Kuchen.\"" } },
      { ask: { q: "Who were the witnesses to the bet?", o: ["Klaus and Greta", "Milo and Paolo", "Frau Meier and Herr Bauer"], a: 0, x: "\"Zeugen: Klaus und Greta.\" You met Greta in Hamburg." } },
      { who: "Hedda", de: "Weißt du, warum ich die Wette damals verloren habe?", en: "Do you know why I lost the bet back then?" },
      {
        choose: [
          { de: "Ich nehme an, dass du in jeder Stadt länger geblieben bist als geplant.", en: "I assume that you stayed longer than planned in every city.", ok: true },
          { de: "Ich nehme an, dass du bist in jeder Stadt länger geblieben als geplant.", en: "I assume that you stayed longer than planned in every city.", ok: false, why: "After \"dass\" the conjugated verb goes to the end: dass du … geblieben bist." },
        ],
      },
      { who: "Hedda", de: "Genau! Ich wollte nichts verpassen. Jede Stadt hatte eine Geschichte, und ich wollte alle hören.", en: "Exactly! I didn't want to miss anything. Every city had a story, and I wanted to hear them all." },
      { ask: { q: "Why did Hedda lose her bet?", o: ["She stayed too long in every city", "She missed the last train", "She ran out of money in Zürich"], a: 0 } },
      { who: "Hedda", de: "Und du? Was war für dich das Schönste auf der Reise?", en: "And you? What was the best part of the journey for you?" },
      {
        choose: [
          { de: "Am schönsten waren die Menschen, die ich getroffen habe.", en: "The best were the people I met.", ok: true },
          { de: "Am schönsten war das Essen: Ich habe viel zu viel gegessen!", en: "The best was the food: I ate far too much!", ok: true },
          { de: "Am schönsten war, in jeder Stadt eine Karte zu schreiben.", en: "The best was writing a card in every city.", ok: true },
        ],
      },
      { who: "Hedda", de: "Ja, so geht es mir auch. Vor fünfzig Jahren hätte ich das nicht gesagt.", en: "Yes, I feel the same. Fifty years ago I wouldn't have said that." },
      { if: "item:bozen-brief", go: "paolo" },
      { go: "ending" },
    ],
    paolo: [
      { say: "Du greifst in die Tasche und nimmst einen Brief heraus, der nie angekommen ist." },
      { who: "Hedda", de: "Ein Brief? Von wem?", en: "A letter? From whom?" },
      { item: "bozen-brief" },
      { say: "Hedda liest. Zweimal. Dann legt sie den Brief ganz vorsichtig auf den Tisch." },
      { who: "Hedda", de: "Paolo. Fünfzig Jahre. Ich habe nie gewusst, dass er mir geschrieben hat.", en: "Paolo. Fifty years. I never knew that he wrote to me." },
      {
        choose: [
          { de: "Vielleicht könntest du ihm schreiben. Frau Ferrari weiß, wo er wohnt.", en: "Maybe you could write to him. Mrs Ferrari knows where he lives.", ok: true },
          { de: "Vielleicht könntest du ihm schreibt. Frau Ferrari weiß, wo er wohnt.", en: "Maybe you could write to him. Mrs Ferrari knows where he lives.", ok: false, why: "After a modal verb (könntest) the second verb is an infinitive at the end: ihm schreiben." },
        ],
      },
      { who: "Hedda", de: "Das werde ich tun. Die erste Karte, die ich seit Jahren schreibe.", en: "I will. The first card I've written in years." },
      { go: "ending" },
    ],
    ending: [
      { if: "onTime", go: "won" },
      { who: "Hedda", de: "Aber warte mal. Wie viele Tage waren es? Du bist nach dem achtzigsten Tag angekommen!", en: "But wait. How many days was it? You arrived after the eightieth day!" },
      { who: "Hedda", de: "Dann hast du die Wette auch verloren. Genau wie ich! Das ist wunderbar. Dann sind wir quitt.", en: "Then you lost the bet too. Just like me! That's wonderful. Then we're even." },
      { ask: { q: "How does Hedda react to your late arrival?", o: ["She is delighted: you lost like she did", "She is angry", "She doesn't notice"], a: 0 } },
      { go: "card" },
    ],
    won: [
      { who: "Hedda", de: "Aber warte mal. Wie viele Tage waren es? Du bist vor dem achtzigsten Tag angekommen!", en: "But wait. How many days was it? You arrived before the eightieth day!" },
      { who: "Hedda", de: "Dann hast du die Wette gewonnen, die ich verloren habe! Ich schulde dir einen Kuchen. Setz dich, er steht schon im Ofen.", en: "Then you won the bet that I lost! I owe you a cake. Sit down, it's already in the oven." },
      { ask: { q: "What does Hedda owe you?", o: ["A cake", "A train ticket", "Her album"], a: 0 } },
      { go: "card" },
    ],
    card: [
      { say: "Ihr sitzt bis zum Abend am Fenster. Der See wird dunkel, und auf der anderen Seite gehen die Lichter an. Du nimmst die letzte Karte aus dem Album, eine leere, und legst sie auf den Tisch." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["ich sitze jetzt bei dir am Tisch und schreibe dir diese Karte.", "ich sitze jetzt bei dich am Tisch und schreibe dir diese Karte.", "ich sitze jetzt bei dir am Tisch und schreibst dir diese Karte."], a: 0, x: "\"Bei\" takes the dative: bei dir. With \"ich\" the verb ends in -e: ich schreibe." },
            { o: ["Danke, dass du mich auf diese Reise geschickt hast.", "Danke, dass du mich auf diese Reise geschickt hat.", "Danke, dass du hast mich auf diese Reise geschickt."], a: 0, x: "After \"dass\" the verb goes to the end, and with \"du\" the auxiliary is \"hast\": geschickt hast." },
            { o: ["Ich habe viel gelernt, nicht nur Deutsch.", "Ich bin viel gelernt, nicht nur Deutsch.", "Ich habe viel gelernen, nicht nur Deutsch."], a: 0, x: "\"Lernen\" forms the perfect with haben and the Partizip II gelernt." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
