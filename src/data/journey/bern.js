// Bern. Unit education (Bildung): a student of languages, what Hedda studied, a certificate.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "bern",
  title: "Hedda an der Uni",
  setting: "The university in Bern, a lecture hall and a corridor with noticeboards.",
  scenes: {
    start: [
      { say: "Bern. In Heddas Album steht: \"Ich habe ein Jahr in Bern studiert. Das war das Jahr, in dem ich Mut gelernt habe.\" Du gehst durch die Gänge der Universität und fragst nach dem Archiv. Eine junge Frau hilft dir." },
      { who: "Lena", de: "Hallo! Ich studiere hier Sprachen. In der Schweiz haben wir vier Landessprachen, da lernt man viel. Und du? Studierst du auch?", en: "Hello! I study languages here. In Switzerland we have four national languages, so you learn a lot. And you? Do you study too?" },
      {
        choose: [
          { de: "Nein, aber ich lerne seit einem Jahr Deutsch.", en: "No, but I've been learning German for a year.", ok: true },
          { de: "Nein, aber ich lerne seit ein Jahr Deutsch.", en: "No, but I've been learning German for a year.", ok: false, why: "\"Seit\" always takes the dative: das Jahr → seit einem Jahr." },
          { de: "Nein, aber ich habe seit einem Jahr Deutsch gelernt.", en: "No, but I've learnt German for a year.", ok: false, why: "For something that started in the past and still goes on, German uses the present tense with \"seit\": ich lerne seit einem Jahr." },
        ],
      },
      { who: "Lena", de: "Super! Dann hast du ja ein klares Ziel. Was suchst du hier eigentlich?", en: "Great! Then you have a clear goal. What are you actually looking for here?" },
      { say: "Du erzählst von Hedda. Lena kennt das Archiv und holt eine Mappe." },
      { who: "Lena", de: "Hedda hat Romanistik studiert. Hier ist ihr Zeugnis aus dem Archiv.", en: "Hedda studied Romance languages. Here is her certificate from the archive." },
      { item: "bern-zeugnis" },
      { ask: { q: "In Switzerland the best mark is a 6. What does Hedda's best mark show?", o: ["Her best subject is French", "She failed an exam", "She never studied"], a: 0, x: "Französisch has a 6: the top mark. In Swiss schools 6 is best and 4 is a pass." } },
      { ask: { q: "In which subject is Hedda's mark the lowest?", o: ["French", "Italian", "Linguistics"], a: 2, x: "Linguistik has a 5, the lowest of her marks. It is still a pass." } },
      { who: "Lena", de: "Ich muss gleich in eine Vorlesung. Kommst du mit?", en: "I have to go to a lecture in a moment. Are you coming?" },
      {
        choose: [
          { de: "Sehr gern, ich würde gern eine Vorlesung besuchen.", en: "Very much, I'd like to attend a lecture.", ok: true },
          { de: "Sehr gern, ich würde gern eine Vorlesung zu besuchen.", en: "Very much, I'd like to attend a lecture.", ok: false, why: "\"Würde\" works like a modal verb: the infinitive follows without \"zu\" and stands at the end: würde gern … besuchen." },
        ],
      },
      { item: "bern-vorlesung" },
      { ask: { q: "In which room is the lecture on multilingualism?", o: ["Room 112", "Room 12", "Room 211"], a: 0 } },
      { say: "Die Vorlesung ist spannend. Danach sitzt du mit Lena in der Mensa. Sie erzählt von ihrem Stipendium und ihren Plänen. Dann schreibst du Hedda eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute habe ich in Bern eine Studentin kennengelernt.", "heute bin ich in Bern eine Studentin kennengelernt.", "heute habe ich in Bern eine Studentin kennengelernen."], a: 0, x: "\"Kennenlernen\" forms the perfect with haben: habe … kennengelernt." },
            { o: ["Sie studiert Sprachen, weil sie sich für andere Kulturen interessiert.", "Sie studiert Sprachen, weil sie sich für andere Kulturen über interessiert.", "Sie studiert Sprachen, weil sie sich über andere Kulturen interessiert."], a: 0, x: "The verb is \"sich interessieren für\" (+ accusative). After \"weil\" the verb goes to the end." },
            { o: ["Dein Zeugnis war übrigens sehr gut: Du hast alle Prüfungen bestanden.", "Dein Zeugnis war übrigens sehr gut: Du bist alle Prüfungen bestanden.", "Dein Zeugnis war übrigens sehr gut: Du hast alle Prüfungen bestehen."], a: 0, x: "\"Bestehen\" forms the perfect with haben: hast … bestanden." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
