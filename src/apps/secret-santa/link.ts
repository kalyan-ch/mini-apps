/**
 * Encodes one giver→receiver match into a URL-safe token for a private reveal link.
 * The token lives in the URL fragment (#...), which browsers never send to the server.
 * It is scrambled with a random salt so names aren't readable at a glance; this is
 * obfuscation, not encryption.
 */
export type Match = { giver: string; receiver: string };

export const REVEAL_PATH = "/apps/secret-santa/reveal";

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromBase64Url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const xor = (data: Uint8Array, salt: Uint8Array) => data.map((b, i) => b ^ salt[i % salt.length]);

export function encodeMatch({ giver, receiver }: Match) {
  const salt = crypto.getRandomValues(new Uint8Array(4));
  const data = new TextEncoder().encode(JSON.stringify([giver, receiver]));
  return toBase64Url(new Uint8Array([...salt, ...xor(data, salt)]));
}

export function decodeMatch(token: string): Match | null {
  try {
    const bytes = fromBase64Url(token);
    const [giver, receiver] = JSON.parse(new TextDecoder().decode(xor(bytes.slice(4), bytes.slice(0, 4))));
    return typeof giver === "string" && typeof receiver === "string" && giver && receiver ? { giver, receiver } : null;
  } catch {
    return null;
  }
}
