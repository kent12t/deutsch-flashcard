// Luxemburg. Unit career (Beruf & Karriere): a job interview Milo asks you to help him prepare.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "luxemburg",
  title: "Das Vorstellungsgespräch",
  setting: "A café on the edge of the old town of Luxembourg, the evening before an interview.",
  scenes: {
    start: [
      { say: "Luxemburg. Hier sprechen die Leute Luxemburgisch, Deutsch und Französisch. In der Altstadt wartet schon Milo, mit einem Stapel Papier und einem nervösen Lächeln." },
      { who: "Milo", de: "Moien! So sagt man hier \"Guten Tag\". Ich habe morgen ein Vorstellungsgespräch. Kannst du mit mir üben?", en: "Moien! That's how people say \"hello\" here (Luxembourgish). I have an interview tomorrow. Can you practise with me?" },
      { say: "Er zeigt dir die Stellenanzeige." },
      { item: "luxemburg-anzeige" },
      { ask: { q: "Which languages does the company want?", o: ["German and French", "French and Italian", "Only English"], a: 0, x: "\"Deutsch und Französisch\" are required; English is a plus (\"von Vorteil\")." } },
      { ask: { q: "How long does the internship last?", o: ["Three months", "Six months", "A year"], a: 1 } },
      { who: "Milo", de: "Du bist heute die Personalleitung. Stell mir eine Frage!", en: "You are the head of HR today. Ask me a question!" },
      {
        choose: [
          { de: "Erzählen Sie mir bitte etwas über sich.", en: "Please tell me something about yourself.", ok: true },
          { de: "Erzähl mir bitte etwas über dich.", en: "Please tell me something about yourself.", ok: false, why: "In a job interview the formal \"Sie\" is normal, even between friends practising it. \"Du\" would sound too casual for the real thing." },
        ],
      },
      { who: "Milo", de: "Ich studiere Informatik und habe schon ein Praktikum bei einer Softwarefirma gemacht. Das war stressig, aber ich habe viel gelernt.", en: "I study computer science and have already done an internship at a software company. It was stressful, but I learnt a lot." },
      { who: "Milo", de: "Was soll ich sagen, wenn sie nach dem Gehalt fragen?", en: "What should I say if they ask about the salary?" },
      {
        choose: [
          { de: "Du solltest ehrlich sagen, was du dir vorstellst.", en: "You should honestly say what you have in mind.", ok: true },
          { de: "Du sollst ehrlich sagen, was du dir vorstellst.", en: "You are to honestly say what you have in mind.", ok: false, why: "\"Du sollst\" sounds like an order. For advice use the subjunctive \"du solltest\", which is softer." },
        ],
      },
      { ask: { q: "What advice do you give about the salary?", o: ["Say honestly what he expects", "Never talk about money", "Ask for twice as much"], a: 0 } },
      { who: "Milo", de: "Ich habe mich bei drei Firmen beworben. Das ist die beste, glaube ich.", en: "I've applied to three companies. This one is the best, I think." },
      {
        choose: [
          { de: "Bei welcher Firma würdest du am liebsten arbeiten?", en: "At which company would you most like to work?", ok: true },
          { de: "Bei welche Firma würdest du am liebsten arbeiten?", en: "At which company would you most like to work?", ok: false, why: "\"Bei\" takes the dative: die Firma → bei welcher Firma." },
        ],
      },
      { who: "Milo", de: "Bei dieser. Wenn ich die Stelle bekomme, muss ich nach Luxemburg umziehen. Aber das ist es mir wert.", en: "At this one. If I get the job I have to move to Luxembourg. But it's worth it to me." },
      { say: "Ihr übt noch eine Stunde. Am Ende sagt Milo: \"Danke! Jetzt bin ich nicht mehr nervös.\" Du schreibst Hedda eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute habe ich mit Milo ein Vorstellungsgespräch geübt.", "heute bin ich mit Milo ein Vorstellungsgespräch geübt.", "heute habe ich mit Milo ein Vorstellungsgespräch üben."], a: 0, x: "\"Üben\" forms the perfect with haben: habe … geübt." },
            { o: ["Er hat sich bei einer Firma in Luxemburg beworben.", "Er hat sich bei eine Firma in Luxemburg beworben.", "Er hat beworben sich bei einer Firma in Luxemburg."], a: 0, x: "\"Bei\" takes the dative: einer Firma. The Partizip II goes to the end: beworben." },
            { o: ["Wenn er die Stelle bekommt, muss er nach Luxemburg umziehen.", "Wenn er die Stelle bekommt, er muss nach Luxemburg umziehen.", "Wenn er bekommt die Stelle, muss er nach Luxemburg umziehen."], a: 0, x: "After \"wenn\" the verb goes to the end, and the main clause that follows starts with its verb: …, muss er …" },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
