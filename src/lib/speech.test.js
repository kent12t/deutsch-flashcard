import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { gradeSpeech, listenOnce, canListen, hasRecognition } from "./speech";
import { wordQuestion } from "./questions";
import { buildWords } from "./words";

const pool = buildWords();
const noun = pool.find((w) => w.type === "noun" && w.art && !w.plOnly && w.sentences?.length);

class FakeRec {
  static script = { transcripts: ["hallo"] };
  start() {
    const s = FakeRec.script;
    setTimeout(() => {
      if (s.error) this.onerror?.({ error: s.error });
      else if (s.transcripts) this.onresult?.({ resultIndex: 0, results: [s.transcripts.map((transcript) => ({ transcript }))] });
      this.onend?.();
    }, 0);
  }
  abort() {}
}

beforeEach(() => {
  globalThis.window = { webkitSpeechRecognition: FakeRec };
});
afterEach(() => {
  delete globalThis.window;
});

describe("gradeSpeech", () => {
  it("accepts when any alternative is right", () => {
    const q = wordQuestion(noun, "speak_say", pool);
    const r = gradeSpeech(["bla bla", q.answer.toLowerCase()], q);
    expect(r.ok).toBe(true);
    expect(r.heard).toBe(q.answer.toLowerCase());
  });
  it("accepts an article-less noun with a note", () => {
    const q = wordQuestion(noun, "speak_say", pool);
    const r = gradeSpeech([noun.de], q);
    expect(r.ok).toBe(true);
    expect(r.note).toContain("Remember the article");
    expect(r.note).toContain(noun.art);
  });
  it("rejects a wrong answer and reports what was heard", () => {
    const q = wordQuestion(noun, "speak_say", pool);
    const r = gradeSpeech(["xyzzy", "plugh"], q);
    expect(r.ok).toBe(false);
    expect(r.heard).toBe("xyzzy");
  });
  it("grades read-aloud sentences ignoring punctuation and case", () => {
    const q = wordQuestion(noun, "speak_read", pool);
    expect(gradeSpeech([q.answer.toLowerCase().replace(/[.,!?]/g, "")], q).ok).toBe(true);
    expect(gradeSpeech(["nein danke"], q).ok).toBe(false);
  });
  it("handles an empty transcript list", () => {
    expect(gradeSpeech([], { answer: "der Tisch" }).ok).toBe(false);
  });
});

describe("listenOnce (mocked recognition)", () => {
  it("resolves with the alternatives", async () => {
    FakeRec.script = { transcripts: ["der Tisch", "der Tisch."] };
    expect(hasRecognition()).toBe(true);
    await expect(listenOnce()).resolves.toEqual({ transcripts: ["der Tisch", "der Tisch."] });
  });
  it("maps not-allowed to denied", async () => {
    FakeRec.script = { error: "not-allowed" };
    await expect(listenOnce()).rejects.toMatchObject({ code: "denied" });
  });
  it("maps no-speech, network and aborted", async () => {
    for (const [e, code] of [["no-speech", "no-speech"], ["network", "network"], ["aborted", "aborted"]]) {
      FakeRec.script = { error: e };
      await expect(listenOnce()).rejects.toMatchObject({ code });
    }
  });
  it("rejects with no-speech when nothing was heard", async () => {
    FakeRec.script = {};
    await expect(listenOnce()).rejects.toMatchObject({ code: "no-speech" });
  });
  it("times out", async () => {
    vi.useFakeTimers();
    const orig = FakeRec.prototype.start;
    FakeRec.prototype.start = function () {};
    const p = expect(listenOnce({ timeout: 50 })).rejects.toMatchObject({ code: "timeout" });
    await vi.advanceTimersByTimeAsync(60);
    await p;
    FakeRec.prototype.start = orig;
    vi.useRealTimers();
  });
});

describe("canListen", () => {
  it("is false without recognition support", () => {
    delete globalThis.window.webkitSpeechRecognition;
    expect(canListen()).toBe(false);
  });
});
