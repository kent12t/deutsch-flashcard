// München. Unit shopping (Einkaufen & Geld): a market, prices, paying and change.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "muenchen",
  title: "Honig vom Markt",
  setting: "The market at the Isartor in Munich, a stall selling honey and bread.",
  scenes: {
    start: [
      { say: "München. In Heddas Album steht: \"Auf dem Markt habe ich Honig gekauft. Er war süß, und der Verkäufer war es auch.\" Du möchtest auch etwas für Hedda kaufen. Auf einer Bank vor dem Markt liegt eine Zeitung." },
      { item: "muenchen-paper" },
      { ask: { q: "How much do two jars of honey cost this week?", o: ["10 euros", "13 euros", "6.50 euros"], a: 0, x: "\"Zwei Gläser kosten zusammen 10 Euro\": two jars cost 10 euros together." } },
      { ask: { q: "On which day is the market closed?", o: ["Saturday", "Sunday", "Monday"], a: 1, x: "It's open \"von Montag bis Samstag\", so it's closed on Sunday." } },
      { say: "Am Stand von Herrn Bauer stehen viele Gläser mit Honig und frisches Brot." },
      { who: "Herr Bauer", de: "Grüß Gott! Was darf es sein?", en: "Hello! What can I get you?" },
      {
        choose: [
          { de: "Ich hätte gern ein Glas Honig.", en: "I'd like a jar of honey.", ok: true },
          { de: "Ich habe gern ein Glas Honig.", en: "I like having a jar of honey.", ok: false, why: "\"Ich habe gern\" says you like to have it. To order politely, say \"Ich hätte gern …\" or \"Ich möchte …\"." },
          { de: "Gib mir ein Glas Honig.", en: "Give me a jar of honey.", ok: false, why: "\"Gib\" is the du-form command, which is too blunt for a stranger. Use \"Ich hätte gern …\" or \"Geben Sie mir …, bitte.\"" },
        ],
      },
      { who: "Herr Bauer", de: "Gern. Ein Glas kostet 6,50 Euro. Aber heute gibt es zwei Gläser für zehn Euro.", en: "Sure. One jar costs €6.50. But today there are two jars for ten euros." },
      {
        choose: [
          { de: "Dann nehme ich zwei Gläser. Eins ist ein Geschenk.", en: "Then I'll take two jars. One is a present.", ok: true },
          { de: "Das ist zu teuer. Ich gebe Ihnen fünf Euro.", en: "That's too expensive. I'll give you five euros.", ok: false, why: "Prices at a German market are fixed, so haggling comes across as rude. If the price is too high, say \"Das ist mir zu teuer\" and ask for something cheaper." },
        ],
      },
      { say: "Du nimmst auch eine Brezel für unterwegs." },
      { who: "Herr Bauer", de: "Das macht 11,80 Euro. Haben Sie Kleingeld?", en: "That's €11.80. Do you have small change?" },
      { ask: { q: "What does he ask for?", o: ["Small change", "A bag", "A receipt"], a: 0, x: "\"Das Kleingeld\" means coins and small notes." } },
      {
        choose: [
          { de: "Nein, leider nicht. Ich habe nur einen Zwanziger.", en: "No, sorry. I only have a twenty.", ok: true },
          { de: "Nein, ich habe kein klein Geld.", en: "No, I have no small money.", ok: false, why: "\"Kleingeld\" is one word, a noun: das Kleingeld. You say \"Ich habe kein Kleingeld.\"" },
        ],
      },
      { say: "Herr Bauer gibt dir das Wechselgeld und eine Quittung." },
      { item: "muenchen-bon" },
      { ask: { q: "How much change do you get back?", o: ["€8.20", "€9.20", "€11.80"], a: 0, x: "\"Zurück: 8,20\": 20 minus 11,80." } },
      { effect: { money: -12 }, note: "Honey for Hedda, and a pretzel" },
      { say: "Du packst den Honig vorsichtig in deine Tasche. Dann schreibst du die Karte für Hedda." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute war ich auf dem Markt.", "heute war ich auf der Markt.", "heute war ich auf den Markt."], a: 0, x: "Where you were takes the dative: der Markt → auf dem Markt." },
            { o: ["Ich habe Honig für dich gekauft.", "Ich habe Honig für du gekauft.", "Ich habe Honig für dir gekauft."], a: 0, x: "\"Für\" always takes the accusative: du → dich." },
            { o: ["Zwei Gläser haben nur zehn Euro gekostet.", "Zwei Gläser hat nur zehn Euro gekostet.", "Zwei Gläser haben nur zehn Euro kosten."], a: 0, x: "\"Gläser\" is plural, so \"haben\". The perfect tense ends with the Partizip II: gekostet." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
