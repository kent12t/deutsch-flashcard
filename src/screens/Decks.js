import React, { useEffect, useMemo, useState } from "react";
import { Button, Icon, Sheet, ArticleTag } from "../components/ui";
import { useStore, addCustomWords, deleteDeck, renameDeck } from "../lib/store";
import { DEFAULT_DECK, deckOf, parseList, decodeDeck, deckLink } from "../lib/deckio";

const EXAMPLE = "der Tisch, -e – table\nschön – beautiful\ngehen – to go";

function WordTable({ rows }) {
  return (
    <div className="deck-table" role="table">
      {rows.map((r, i) => (
        <div key={i} role="row" className={`deck-row ${r.error ? "bad" : ""}`}>
          {r.error ? (
            <>
              <span className="deck-line">{r.text}</span>
              <span className="deck-err">⚠ {r.error}</span>
            </>
          ) : (
            <>
              <span className={`deck-line g-${r.word.art || "none"}`}>
                <b>
                  <ArticleTag art={r.word.art} /> {r.word.de}
                </b>
                {r.word.plOnly ? " (Pl.)" : r.word.pl ? `, ${r.word.pl}` : ""}
              </span>
              <span>{r.word.en}</span>
              <span className="chip tiny">{r.word.type}</span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export function ImportListSheet({ open, onClose }) {
  const [text, setText] = useState("");
  const [deck, setDeck] = useState(DEFAULT_DECK);
  const parsed = useMemo(() => parseList(text), [text]);
  if (!open) return null;
  const save = () => {
    addCustomWords(parsed.words, deck.trim() || DEFAULT_DECK);
    setText("");
    onClose();
  };
  return (
    <Sheet open title="Import list" onClose={onClose}>
      <div className="form">
        <p className="muted small">Paste one word per line, straight from your textbook or class notes.</p>
        <textarea className="deck-text" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={EXAMPLE} spellCheck={false} aria-label="Word list" />
        {parsed.words.length + parsed.errors.length > 0 && (
          <>
            <p className="small">
              <b>{parsed.words.length}</b> words
              {parsed.errors.length > 0 && <span className="deck-err"> · {parsed.errors.length} lines need a fix</span>}
            </p>
            <WordTable rows={parsed.rows} />
          </>
        )}
        <label>
          Deck name
          <input value={deck} onChange={(e) => setDeck(e.target.value)} placeholder={DEFAULT_DECK} />
        </label>
        <Button size="lg" block disabled={!parsed.words.length} onClick={save}>
          Save {parsed.words.length || ""} words
        </Button>
      </div>
    </Sheet>
  );
}

function DeckCard({ name, words }) {
  const [note, setNote] = useState("");
  async function share() {
    const url = await deckLink(name, words);
    try {
      if (navigator.share) {
        await navigator.share({ title: name, text: `${name} · ${words.length} words`, url });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied");
    } catch {
      setNote("Copy failed");
    }
    setTimeout(() => setNote(""), 2500);
  }
  return (
    <details className="card deck-card">
      <summary>
        <span>
          <b>{name}</b> <span className="muted small">· {words.length} words</span>
        </span>
      </summary>
      <div className="deck-actions">
        <Button variant="secondary" size="sm" onClick={share}>
          🔗 {note || "Share"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            const to = window.prompt("Rename deck", name);
            if (to && to.trim()) renameDeck(name, to);
          }}
        >
          Rename
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (window.confirm(`Delete deck "${name}" and its ${words.length} words?`)) deleteDeck(name);
          }}
        >
          <Icon name="trash" size={16} /> Delete deck
        </Button>
      </div>
      <ul className="deck-words">
        {words.map((w, i) => (
          <li key={i} className={`g-${w.art || "none"}`}>
            <b>
              <ArticleTag art={w.art} /> {w.de}
            </b>{" "}
            <span className="muted">{w.en}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Custom words grouped by deck, each with share / delete. */
export function DeckList() {
  const custom = useStore((s) => s.custom);
  const groups = useMemo(() => {
    const m = new Map();
    custom.forEach((c) => {
      const k = deckOf(c);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(c);
    });
    return [...m.entries()];
  }, [custom]);
  if (!groups.length) return null;
  return (
    <section className="stack">
      <h2 className="section-title">My decks</h2>
      {groups.map(([name, ws]) => (
        <DeckCard key={name} name={name} words={ws} />
      ))}
    </section>
  );
}

/** Shows an import preview when the page was opened with `#deck=<payload>`. */
export default function DeckImport() {
  const [payload] = useState(() => (location.hash.startsWith("#deck=") ? location.hash.slice(6) : null));
  const [deck, setDeck] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(!!payload);

  useEffect(() => {
    if (!payload) return;
    history.replaceState(null, "", location.pathname + location.search);
    decodeDeck(payload).then(setDeck, (e) => setError(e.message || "Invalid deck link"));
  }, [payload]);

  if (!open) return null;
  return (
    <Sheet open title="Shared deck" onClose={() => setOpen(false)}>
      {error ? (
        <p className="deck-err">{error}</p>
      ) : !deck ? (
        <p className="muted">Opening…</p>
      ) : (
        <div className="form">
          <p>
            <b>{deck.name}</b> · {deck.words.length} words
          </p>
          <WordTable rows={deck.words.slice(0, 30).map((word) => ({ word, error: null }))} />
          {deck.words.length > 30 && <p className="muted small">…and {deck.words.length - 30} more</p>}
          <Button
            size="lg"
            block
            onClick={() => {
              addCustomWords(deck.words, deck.name);
              setOpen(false);
            }}
          >
            Import
          </Button>
        </div>
      )}
    </Sheet>
  );
}
