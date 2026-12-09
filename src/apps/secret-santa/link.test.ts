import { describe, expect, it } from "vitest";
import { decodeMatch, encodeMatch } from "./link";

describe("reveal links", () => {
  it("round-trips a match", () => {
    expect(decodeMatch(encodeMatch({ giver: "Ann", receiver: "Bob" }))).toEqual({ giver: "Ann", receiver: "Bob" });
  });

  it("handles spaces, accents and emoji in names", () => {
    const match = { giver: "Mary Jane", receiver: "José 🎄 Núñez" };
    expect(decodeMatch(encodeMatch(match))).toEqual(match);
  });

  it("produces URL-safe tokens", () => {
    for (let i = 0; i < 200; i++) expect(encodeMatch({ giver: "Ann", receiver: `Bob${i}` })).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("doesn't show the names in plain sight", () => {
    const token = encodeMatch({ giver: "Annabelle", receiver: "Bartholomew" });
    expect(token).not.toMatch(/Bartholomew|Annabelle/);
    expect(atob(token.replace(/-/g, "+").replace(/_/g, "/"))).not.toMatch(/Bartholomew/);
  });

  it("gives a different link each time for the same match", () => {
    const tokens = new Set(Array.from({ length: 20 }, () => encodeMatch({ giver: "Ann", receiver: "Bob" })));
    expect(tokens.size).toBeGreaterThan(1);
  });

  it.each(["", "abc", "!!!not-base64!!!", "AAAAAAAAAAAA", btoa('["Ann"]')])("rejects a broken token: %j", (token) => {
    expect(decodeMatch(token)).toBeNull();
  });

  it("rejects a token that was cut short", () => {
    const token = encodeMatch({ giver: "Ann", receiver: "Bob" });
    expect(decodeMatch(token.slice(0, -4))).toBeNull();
  });
});
