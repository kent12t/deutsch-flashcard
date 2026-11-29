// Shared by scripts/gen-audio.mjs and the app so audio file names always match.
export const normalise = (text) => String(text ?? "").trim().replace(/\s+/g, " ");

/** First 12 hex chars of SHA-1 of the normalised text. */
export async function audioKey(text) {
  const data = new TextEncoder().encode(normalise(text));
  const buf = await globalThis.crypto.subtle.digest("SHA-1", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 12);
}
