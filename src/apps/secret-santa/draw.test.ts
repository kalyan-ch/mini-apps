import { describe, expect, it } from "vitest";
import { drawPairs, pairKey } from "./draw";

const people = (n: number) => Array.from({ length: n }, (_, i) => `P${i}`);
const blocked = (...pairs: [string, string][]) => new Set(pairs.map(([a, b]) => pairKey(a, b)));

function expectValidDraw(names: string[], pairs: Record<string, string> | null) {
  expect(pairs).not.toBeNull();
  expect(Object.keys(pairs!).sort()).toEqual([...names].sort()); // everyone gives once
  expect(Object.values(pairs!).sort()).toEqual([...names].sort()); // everyone receives once
  for (const giver of names) expect(pairs![giver]).not.toBe(giver); // nobody draws themselves
}

describe("pairKey", () => {
  it("is the same in both directions", () => {
    expect(pairKey("Ann", "Bob")).toBe(pairKey("Bob", "Ann"));
  });

  it("differs for different pairs", () => {
    expect(pairKey("Ann", "Bob")).not.toBe(pairKey("Ann", "Cat"));
  });
});

describe("drawPairs", () => {
  it.each([2, 3, 4, 5, 8, 12, 30])("gives a valid draw for %i people, every time", (n) => {
    const names = people(n);
    for (let run = 0; run < 300; run++) expectValidDraw(names, drawPairs(names, new Set()));
  });

  it("swaps the only two people", () => {
    expect(drawPairs(["Ann", "Bob"], new Set())).toEqual({ Ann: "Bob", Bob: "Ann" });
  });

  it("never hangs when the last person would be left with themselves", () => {
    // With 3 people, roughly 1 in 4 naive passes ends this way; all must still succeed.
    for (let run = 0; run < 1000; run++) expectValidDraw(["A", "B", "C"], drawPairs(["A", "B", "C"], new Set()));
  });

  it("respects rules in both directions", () => {
    const names = ["Ann", "Bob", "Cat", "Dan"];
    const rules = blocked(["Ann", "Bob"], ["Cat", "Dan"]);
    for (let run = 0; run < 300; run++) {
      const pairs = drawPairs(names, rules);
      expectValidDraw(names, pairs);
      expect(pairs!.Ann).not.toBe("Bob");
      expect(pairs!.Bob).not.toBe("Ann");
      expect(pairs!.Cat).not.toBe("Dan");
      expect(pairs!.Dan).not.toBe("Cat");
    }
  });

  it("finds the only draw that satisfies tight rules", () => {
    // Ann can't give to Bob or Dan, so Ann must give to Cat.
    const names = ["Ann", "Bob", "Cat", "Dan"];
    for (let run = 0; run < 100; run++) {
      const pairs = drawPairs(names, blocked(["Ann", "Bob"], ["Ann", "Dan"]));
      expectValidDraw(names, pairs);
      expect(pairs!.Ann).toBe("Cat");
    }
  });

  it("returns null when the rules make a draw impossible", () => {
    expect(drawPairs(["Ann", "Bob"], blocked(["Ann", "Bob"]))).toBeNull();
    expect(drawPairs(["Ann", "Bob", "Cat"], blocked(["Ann", "Bob"], ["Ann", "Cat"]))).toBeNull();
    // 3 people form a single loop, so blocking Ann and Bob rules out both directions of it.
    expect(drawPairs(["Ann", "Bob", "Cat"], blocked(["Ann", "Bob"]))).toBeNull();
  });

  it("returns null for fewer than 2 people", () => {
    expect(drawPairs(["Ann"], new Set())).toBeNull();
  });

  it("returns an empty draw for nobody", () => {
    expect(drawPairs([], new Set())).toEqual({});
  });

  it("is random: produces different draws over many runs", () => {
    const names = people(4);
    const seen = new Set(Array.from({ length: 200 }, () => JSON.stringify(drawPairs(names, new Set()))));
    expect(seen.size).toBeGreaterThan(1);
  });
});
