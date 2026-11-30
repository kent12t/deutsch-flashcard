// Zürich. Unit media (Medien): a newspaper archive, sources, saving and sharing.
const CLOSINGS = { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] };

export default {
  city: "zuerich",
  title: "Im Zeitungsarchiv",
  setting: "A newspaper archive in the old town of Zürich.",
  scenes: {
    start: [
      { say: "Zürich. In Heddas Album fehlt eine Karte, aber ein Zettel liegt bei: \"Zürcher Abendbote, Juni 1974. Fragt im Archiv!\" Das Zeitungsarchiv liegt in der Altstadt, in einem Haus mit schmalen Fenstern." },
      { who: "Frau Meier", de: "Grüezi! Was kann ich für Sie tun?", en: "Hello! (\"Grüezi\" is the Swiss German way to say \"Guten Tag\".) What can I do for you?" },
      {
        choose: [
          { de: "Grüezi! Können Sie mir sagen, wo ich alte Zeitungen finde?", en: "Hello! Can you tell me where I can find old newspapers?", ok: true },
          { de: "Grüezi! Können Sie mir sagen, wo finde ich alte Zeitungen?", en: "Hello! Can you tell me where do I find old newspapers?", ok: false, why: "After \"Können Sie mir sagen, …\" the question becomes a subordinate clause, so the verb goes to the end: wo ich alte Zeitungen finde." },
        ],
      },
      { who: "Frau Meier", de: "Dort drüben am Computer. Alle Ausgaben sind digital gespeichert. Welchen Artikel suchen Sie?", en: "Over there at the computer. All issues are saved digitally. Which article are you looking for?" },
      {
        choose: [
          { de: "Ich suche einen Artikel, der 1974 über meine Großtante veröffentlicht wurde.", en: "I'm looking for an article that was published about my great-aunt in 1974.", ok: true },
          { de: "Ich suche einen Artikel, die 1974 über meine Großtante veröffentlicht wurde.", en: "I'm looking for an article that was published about my great-aunt in 1974.", ok: false, why: "A relative pronoun agrees with the noun it refers to: der Artikel → der. The verb goes to the end: veröffentlicht wurde." },
        ],
      },
      { say: "Nach einer Viertelstunde findest du ihn. Du druckst ihn aus und liest ihn am Fenster." },
      { item: "zuerich-artikel" },
      { ask: { q: "How does Hedda travel, according to the article?", o: ["By car", "By train, with one suitcase", "By plane"], a: 1, x: "\"Sie reist mit dem Zug, mit einem Koffer.\"" } },
      { ask: { q: "What does the newspaper say about the bet?", o: ["Hedda wants to reach Lake Constance in 80 days", "Hedda has already won", "Hedda gave up in Zürich"], a: 0 } },
      { ask: { q: "Why is Hedda travelling alone?", o: ["She has no friends", "She wants to prove that it is possible", "Nobody had time"], a: 1, x: "\"Sie will beweisen, dass es möglich ist.\"" } },
      { who: "Frau Meier", de: "Der Artikel ist eine gute Quelle für Ihre Familiengeschichte. Aber nicht alles in alten Zeitungen ist zuverlässig.", en: "The article is a good source for your family history. But not everything in old newspapers is reliable." },
      {
        choose: [
          { de: "Stimmt. Ich werde die Informationen mit anderen Quellen vergleichen.", en: "True. I'll compare the information with other sources.", ok: true },
          { de: "Stimmt. Ich werde die Informationen mit andere Quellen vergleichen.", en: "True. I'll compare the information with other sources.", ok: false, why: "\"Mit\" always takes the dative. In the dative plural the adjective ends in -en: mit anderen Quellen." },
        ],
      },
      { say: "Frau Meier schickt dir eine Kopie per E-Mail. Du darfst sie speichern, aber nicht veröffentlichen. Draußen regnet es leise. Zeit für eine Karte." },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["heute habe ich im Archiv einen Artikel über dich gefunden.", "heute habe ich im Archiv einen Artikel über dir gefunden.", "heute ich habe im Archiv einen Artikel über dich gefunden."], a: 0, x: "\"Über\" with a topic takes the accusative: über dich. And the verb stays in second place." },
            { o: ["Du warst sehr mutig, weil du allein gereist bist.", "Du warst sehr mutig, weil du bist allein gereist.", "Du warst sehr mutig, weil du allein gereist hast."], a: 0, x: "After \"weil\" the verb goes to the end. \"Reisen\" is a motion verb, so the perfect uses sein: gereist bist." },
            { o: ["Ich werde den Artikel speichern und mit meiner Familie teilen.", "Ich werde den Artikel speichern und mit meine Familie teilen.", "Ich werde den Artikel speichern und mit meinen Familie teilen."], a: 0, x: "\"Mit\" takes the dative: die Familie → mit meiner Familie." },
            CLOSINGS,
          ],
        },
      },
    ],
  },
};
