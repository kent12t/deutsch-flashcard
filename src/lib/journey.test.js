import { describe, it, expect } from "vitest";
import { newJourney, departures, depart, arrive, cancelRide, work, applyEffect, finishEpisode, stranded, levelOk, RIDE_PAY, WORK_PAY } from "./journey";
import { START, START_MONEY, STAY_DAYS, TRAINS, FINISH, CITIES } from "../data/journey/route";

describe("journey rules", () => {
  it("starts in Berlin on day 1 with the start fund and a stamp", () => {
    const j = newJourney();
    expect(j.city).toBe(START);
    expect(j.day).toBe(1);
    expect(j.money).toBe(START_MONEY);
    expect(j.stamps).toEqual([{ city: START, day: 1 }]);
  });

  it("compares levels", () => {
    expect(levelOk("A1", "A1")).toBe(true);
    expect(levelOk("A2", "A1")).toBe(false);
    expect(levelOk("A1", "B1")).toBe(true);
  });

  it("lists departures and blocks cities above the learner's level", () => {
    const j = newJourney();
    const legs = departures(j, "A1");
    expect(legs.some((d) => d.to === "hamburg" && !d.blocked)).toBe(true);
    expect(legs.find((d) => d.to === "wien").blocked).toBe("level");
    expect(departures(j, "A2").find((d) => d.to === "wien").blocked).toBe(null);
  });

  it("blocks tickets you can't afford", () => {
    const j = newJourney();
    j.money = 10;
    const legs = departures(j, "A1");
    expect(legs.find((d) => d.to === "hamburg" && d.train === "ICE").blocked).toBe("money");
    expect(legs.find((d) => d.to === "hamburg" && d.train === "BUS").blocked).toBe(null);
  });

  it("buys a ticket, rides, arrives, pays for correct answers and stamps once", () => {
    const j = newJourney();
    expect(depart(j, { to: "hamburg", train: "ICE", price: 39 })).toBe(true);
    expect(j.money).toBe(START_MONEY - 39);
    expect(depart(j, { to: "leipzig", train: "RE", price: 12 })).toBe(false); // already riding
    const r = arrive(j, 7);
    expect(r).toEqual({ earned: 7 * RIDE_PAY, first: true, finished: false });
    expect(j.city).toBe("hamburg");
    expect(j.day).toBe(1 + TRAINS.ICE.days);
    expect(j.money).toBe(START_MONEY - 39 + 7 * RIDE_PAY);
    depart(j, { to: "berlin", train: "BUS", price: 9 });
    expect(arrive(j, 0).first).toBe(false);
    expect(j.stamps.filter((s) => s.city === "berlin").length).toBe(1);
  });

  it("refunds a cancelled ride", () => {
    const j = newJourney();
    depart(j, { to: "leipzig", train: "RE", price: 12 });
    cancelRide(j);
    expect(j.money).toBe(START_MONEY);
    expect(j.ride).toBe(null);
  });

  it("finishes the journey on reaching the finish", () => {
    const j = newJourney();
    j.city = "zuerich";
    depart(j, { to: FINISH, train: "RE", price: 15 });
    expect(arrive(j, 0).finished).toBe(true);
    expect(j.finished).toEqual({ day: j.day });
    expect(depart(j, { to: "zuerich", train: "RE", price: 15 })).toBe(false);
  });

  it("charges the stay once per city and keeps the postcard", () => {
    const j = newJourney();
    expect(finishEpisode(j, "berlin", ["Liebe Hedda,"])).toBe(true);
    expect(j.day).toBe(1 + STAY_DAYS);
    expect(finishEpisode(j, "berlin", ["Liebe Hedda,", "noch einmal"])).toBe(false);
    expect(j.day).toBe(1 + STAY_DAYS);
    expect(j.postcards.berlin.lines).toEqual(["Liebe Hedda,", "noch einmal"]);
  });

  it("works a shift and applies scene effects without going negative", () => {
    const j = newJourney();
    expect(work(j, 5)).toBe(5 * WORK_PAY);
    expect(j.day).toBe(2);
    applyEffect(j, { money: -1000, days: -10 });
    expect(j.money).toBe(0);
    expect(j.day).toBe(1);
  });

  it("knows when you are stranded", () => {
    const j = newJourney();
    expect(stranded(j, "A1")).toBe(false);
    j.money = 0;
    expect(stranded(j, "A1")).toBe(true);
  });

  it("never strands you with the start fund at any level", () => {
    for (const city of Object.keys(CITIES)) {
      const j = newJourney();
      j.city = city;
      expect(stranded(j, "B1"), city).toBe(false);
    }
  });
});
