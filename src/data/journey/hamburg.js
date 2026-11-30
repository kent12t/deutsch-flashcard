// Hamburg. Unit family: meeting Hedda's old friend and her family.
export default {
  city: "hamburg",
  title: "Bei Greta in Altona",
  setting: "A house in Altona, Hamburg, on a rainy afternoon.",
  scenes: {
    start: [
      { say: "Hamburg. Rain, gulls, the smell of the harbour. For this city, Hedda's album has a name and an address: Greta Brandt, Altona." },
      { say: "You ring the bell. A woman of about eighty opens the door, with a girl beside her." },
      { who: "Greta", de: "Ja, bitte?", en: "Yes?" },
      {
        choose: [
          { de: "Guten Tag, Frau Brandt. Hedda Lorenz ist meine Großtante.", en: "Good afternoon, Mrs Brandt. Hedda Lorenz is my great-aunt.", ok: true },
          { de: "Hallo Greta! Na, wie geht's dir?", en: "Hi Greta! So, how are you doing?", ok: false, why: "You've just met, and she is eighty. Use \"Sie\" and her surname: \"Guten Tag, Frau Brandt.\"" },
        ],
      },
      { who: "Greta", de: "Hedda? Meine Hedda? Kommen Sie herein!", en: "Hedda? My Hedda? Come in!" },
      { who: "Greta", de: "Das ist Jule, meine Enkelin.", en: "This is Jule, my granddaughter." },
      { who: "Jule", de: "Hallo! Meine Mutter ist Gretas Tochter.", en: "Hi! My mother is Greta's daughter." },
      { ask: { q: "Who is Jule?", o: ["Greta's daughter", "Greta's granddaughter", "Greta's sister"], a: 1, x: "\"Meine Enkelin\": my granddaughter." } },
      { say: "Greta takes an old photo from a drawer and turns it over." },
      { item: "hamburg-photo" },
      { ask: { q: "Who took the photo?", o: ["Hedda", "Greta's brother", "Greta's father"], a: 1, x: "\"Mein Bruder Klaus\": my brother Klaus." } },
      { who: "Greta", de: "Hedda hat die Fähre verpasst. Sie war sehr sauer!", en: "Hedda missed the ferry. She was really annoyed!" },
      { who: "Jule", de: "Oma, wir können heute mit der Fähre fahren!", en: "Grandma, we can take the ferry today!" },
      { item: "hamburg-ferry" },
      { ask: { q: "Today is Saturday. How often does the ferry go?", o: ["Every 15 minutes", "Every 30 minutes", "Once an hour"], a: 1 } },
      { say: "At the Landungsbrücken, a ferry is just pulling away from the pier." },
      {
        choose: [
          { de: "Schnell, wir laufen!", en: "Quick, let's run!", go: "run" },
          { de: "Kein Problem. Wir nehmen die nächste Fähre.", en: "No problem. We'll take the next ferry.", go: "wait" },
        ],
      },
    ],
    run: [
      { say: "You run. The ferry leaves without you." },
      { who: "Greta", de: "Genau wie Hedda!", en: "Just like Hedda!" },
      { say: "Greta laughs until she has to sit down. Thirty minutes later, the next ferry comes." },
      { go: "ferry" },
    ],
    wait: [
      { who: "Jule", de: "In dreißig Minuten kommt die nächste.", en: "The next one comes in thirty minutes." },
      { say: "You wait with a coffee. The next ferry comes on time." },
      { go: "ferry" },
    ],
    ferry: [
      { say: "On the ferry, Greta points at the cranes and the old red warehouses." },
      { who: "Greta", de: "Hedda wollte immer weiter, weiter, weiter. Nehmen Sie das für die Reise.", en: "Hedda always wanted to go further, further, further. Take this for the journey." },
      { effect: { money: 20 }, note: "Greta gives you money for the journey" },
      { who: "Jule", de: "Schreibst du Hedda eine Karte? Ich habe Briefmarken!", en: "Are you writing Hedda a card? I have stamps!" },
      {
        postcard: {
          slots: [
            { o: ["Liebe Hedda,"] },
            { o: ["ich bin bei Greta in Hamburg.", "ich bin bei Greta nach Hamburg.", "ich bin zu Greta in Hamburg."], a: 0, x: "\"bei\" + a person is at their place; \"in\" + the city." },
            { o: ["Ihre Enkelin heißt Jule.", "Sein Enkelin heißt Jule.", "Ihr Enkelin heißt Jule."], a: 0, x: "Greta's granddaughter is \"ihre\" (her). Enkelin is feminine, so ihre takes -e." },
            { o: ["Wir fahren heute mit der Fähre.", "Wir fahren heute mit die Fähre.", "Wir fahren heute mit dem Fähre."], a: 0, x: "mit takes the dative: die Fähre → mit der Fähre." },
            { o: ["Viele Grüße", "Liebe Grüße", "Bis bald"] },
          ],
        },
      },
    ],
  },
};
