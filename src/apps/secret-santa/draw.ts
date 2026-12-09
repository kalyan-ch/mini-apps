export const pairKey = (a: string, b: string) => [a, b].sort().join("\u0000");

const MAX_ATTEMPTS = 1000;

// One pass: each giver picks a random remaining receiver that isn't themselves (or blocked).
function attempt(names: string[], blocked: Set<string>) {
  const receivers = [...names];
  const pairs: Record<string, string> = {};
  for (const giver of names) {
    const options = receivers.filter((r) => r !== giver && !blocked.has(pairKey(giver, r)));
    if (!options.length) return null; // stuck, e.g. only yourself left
    const receiver = options[Math.floor(Math.random() * options.length)];
    pairs[giver] = receiver;
    receivers.splice(receivers.indexOf(receiver), 1);
  }
  return pairs;
}

/** Giver -> receiver map, or null if no valid draw was found. */
export function drawPairs(names: string[], blocked: Set<string>) {
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const pairs = attempt(names, blocked);
    if (pairs) return pairs;
  }
  return null;
}
