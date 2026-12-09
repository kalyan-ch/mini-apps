"use client";

import { useState, type ReactNode } from "react";
import { drawPairs, pairKey } from "./draw";
import { Envelope, initial } from "./Envelope";
import { Icon } from "./icons";
import { encodeMatch, REVEAL_PATH } from "./link";

const YEAR = 2026;

const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 transition-colors disabled:cursor-not-allowed disabled:opacity-40";
const outlineBtn = `${btn} border border-ss-pine-500 hover:bg-ss-pine-700`;
const cranberryBtn = `${btn} bg-ss-cranberry-500 font-semibold text-ss-cream-50 hover:bg-ss-cranberry-600`;
const field = "w-full min-w-0 rounded-xl border border-ss-pine-600 bg-ss-pine-900 px-3.5 text-ss-cream-100 placeholder:text-ss-sage-500";
const iconBtn = "grid size-[30px] shrink-0 place-items-center rounded-lg transition-colors hover:bg-ss-pine-700 hover:text-ss-cream-100";

const capitalize = (name: string) => name.replace(/(^|\s)\S/g, (c) => c.toUpperCase());

function Pill({ children, gold }: { children: ReactNode; gold?: boolean }) {
  return (
    <span
      className={`rounded-full border px-3.5 py-2 text-sm ${
        gold ? "border-ss-gold-400 bg-ss-gold-400 font-semibold text-ss-pine-900" : "border-ss-pine-700 bg-ss-pine-800 text-ss-sage-300"
      }`}
    >
      {children}
    </span>
  );
}

function Progress({ value, max, label, text }: { value: number; max: number; label: string; text: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="h-2 min-w-40 flex-1 overflow-hidden rounded-full bg-ss-pine-900"
      >
        <div className="h-full rounded-full bg-ss-gold-400 transition-[width] duration-300" style={{ width: `${(value / max) * 100}%` }} />
      </div>
      <span className="text-sm text-ss-sage-300">{text}</span>
    </div>
  );
}

type Mode = "links" | "screen";
const MODES: [Mode, string][] = [
  ["links", "Send links"],
  ["screen", "Pass the screen"],
];

function Panel(props: { n: number; title: string; subtitle?: string; actions?: ReactNode; main?: boolean; children: ReactNode }) {
  const { n, title, subtitle, actions, main, children } = props;
  return (
    <section
      aria-labelledby={`step-${n}`}
      className={`flex flex-col rounded-[18px] border border-ss-pine-700 bg-ss-pine-800 ${main ? "gap-[22px] p-[clamp(18px,4vw,28px)]" : "gap-4 p-6"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-[30px] shrink-0 place-items-center rounded-full border-[1.5px] border-ss-gold-400 font-ss-display text-[15px] font-semibold text-ss-gold-400">
            {n}
          </span>
          <div>
            <h2 id={`step-${n}`} className={`font-ss-display font-semibold ${main ? "text-2xl" : "text-[21px]"}`}>
              {title}
            </h2>
            {subtitle && <p className="text-sm text-ss-sage-400">{subtitle}</p>}
          </div>
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export default function SecretSanta() {
  const [names, setNames] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [rules, setRules] = useState<[string, string][]>([]);
  const [ruleA, setRuleA] = useState("");
  const [ruleB, setRuleB] = useState("");
  const [pairs, setPairs] = useState<Record<string, string> | null>(null);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [peeked, setPeeked] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [mode, setMode] = useState<Mode>("links");
  const [copied, setCopied] = useState<Set<string>>(new Set());
  const [justCopied, setJustCopied] = useState<string | null>(null);

  const reset = () => {
    setPairs(null);
    setRevealed(new Set());
    setPeeked(new Set());
    setCopied(new Set());
    setError("");
  };

  const addName = () => {
    const name = capitalize(draft.trim().replace(/\s+/g, " "));
    if (!name || names.some((n) => n.toLowerCase() === name.toLowerCase())) return;
    setNames([...names, name]);
    setDraft("");
    reset();
  };

  const removeName = (name: string) => {
    setNames(names.filter((n) => n !== name));
    setRules(rules.filter((r) => !r.includes(name)));
    reset();
  };

  const addRule = () => {
    if (!ruleA || !ruleB || ruleA === ruleB) return;
    if (rules.some(([a, b]) => pairKey(a, b) === pairKey(ruleA, ruleB))) return;
    setRules([...rules, [ruleA, ruleB]]);
    setRuleA("");
    setRuleB("");
    reset();
  };

  const removeRule = (key: string) => {
    setRules(rules.filter((r) => pairKey(...r) !== key));
    reset();
  };

  const draw = () => {
    reset();
    const result = drawPairs(names, new Set(rules.map(([a, b]) => pairKey(a, b))));
    if (result) setPairs(result);
    else setError("No valid draw with these rules. Remove a rule or add people.");
  };

  const toggle = (name: string) => {
    const next = new Set(revealed);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setRevealed(next);
    setPeeked(new Set(peeked).add(name));
  };

  const allRevealed = names.length > 0 && revealed.size === names.length;
  const toggleAll = () => {
    setRevealed(allRevealed ? new Set() : new Set(names));
    setPeeked(allRevealed ? peeked : new Set(names));
  };

  const copyLink = async (giver: string) => {
    const url = `${location.origin}${REVEAL_PATH}#${encodeMatch({ giver, receiver: pairs![giver] })}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt(`Copy ${giver}'s link`, url); // clipboard blocked (e.g. plain http)
    }
    setCopied((prev) => new Set(prev).add(giver));
    setJustCopied(giver);
    setTimeout(() => setJustCopied((g) => (g === giver ? null : g)), 1500);
  };

  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-ss-gold-400 uppercase">Gift exchange · {YEAR}</p>
          <h1 className="mt-1.5 font-ss-display text-[clamp(40px,10vw,52px)] leading-[1.05] font-semibold">Secret Santa</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Pill>{names.length === 1 ? "1 person" : `${names.length} people`}</Pill>
          <Pill>{plural(rules.length, "rule")}</Pill>
          {pairs && <Pill gold>Drawn</Pill>}
        </div>
      </header>

      <div className="flex flex-wrap items-start gap-6">
        <aside className="flex max-w-[400px] min-w-0 flex-[1_1_380px] flex-col gap-5 max-lg:max-w-none">
          <Panel n={1} title="Participants" actions={<span className="text-sm text-ss-sage-400">{names.length} so far</span>}>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addName();
              }}
            >
              <label htmlFor="ss-name" className="sr-only">
                Name
              </label>
              <input id="ss-name" className={`${field} h-[46px] flex-1`} placeholder="Add a name" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button className={`${btn} h-[46px] bg-ss-gold-400 font-semibold text-ss-pine-900 hover:bg-ss-gold-300`}>Add</button>
            </form>
            {names.length > 0 && (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
                {names.map((n) => (
                  <li key={n} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-ss-pine-700 bg-ss-pine-900 p-1.5">
                    <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-ss-cranberry-500 font-ss-display text-sm font-semibold">
                      {initial(n)}
                    </span>
                    <span className="flex-1 truncate">{n}</span>
                    <button onClick={() => removeName(n)} aria-label={`Remove ${n}`} className={`${iconBtn} text-ss-sage-500`}>
                      <Icon name="x" size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel n={2} title="Rules" subtitle="Pairs who shouldn't draw each other">
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["ss-rule-a", "Person", ruleA, setRuleA, names],
                  ["ss-rule-b", "Can't draw", ruleB, setRuleB, names.filter((n) => n !== ruleA)],
                ] as const
              ).map(([id, label, value, set, options]) => (
                <div key={id} className="flex min-w-0 flex-col gap-1.5">
                  <label htmlFor={id} className="text-xs text-ss-sage-400">
                    {label}
                  </label>
                  <select id={id} className={`${field} h-11`} value={value} onChange={(e) => set(e.target.value)}>
                    <option value="">Pick someone</option>
                    {options.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <button onClick={addRule} disabled={!ruleA || !ruleB || ruleA === ruleB} className={`${btn} w-full border border-dashed border-ss-pine-500 hover:bg-ss-pine-700`}>
              + Add rule
            </button>
            {rules.length > 0 && (
              <ul className="flex flex-col gap-2">
                {rules.map(([a, b]) => (
                  <li key={pairKey(a, b)} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-ss-rule-border bg-ss-rule-bg py-1.5 pr-1.5 pl-3.5">
                    <span className="truncate">{a}</span>
                    <Icon name="ban" className="text-ss-rule-icon" />
                    <span className="sr-only">can&apos;t draw</span>
                    <span className="flex-1 truncate">{b}</span>
                    <button onClick={() => removeRule(pairKey(a, b))} aria-label={`Remove rule ${a} and ${b}`} className={`${iconBtn} text-ss-rule-remove`}>
                      <Icon name="x" size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </aside>

        <div className="min-w-0 flex-[999_1_560px]">
          <Panel
            n={3}
            main
            title="The draw"
            subtitle={
              !pairs
                ? "Add everyone, set any rules, then draw."
                : mode === "links"
                  ? "Send each person their own link. Only they will see their match."
                  : "Pass the screen around. Each person opens only their own envelope."
            }
            actions={
              <div className="flex flex-wrap gap-2">
                {pairs && mode === "screen" && (
                  <button onClick={toggleAll} className={outlineBtn}>
                    <Icon name={allRevealed ? "eyeOff" : "eye"} />
                    {allRevealed ? "Hide all" : "Show all"}
                  </button>
                )}
                <button onClick={draw} disabled={names.length < 2} className={cranberryBtn}>
                  <Icon name="refresh" />
                  {pairs ? "Redraw" : "Draw pairs"}
                </button>
              </div>
            }
          >
            {error && (
              <p role="alert" className="rounded-xl border border-ss-rule-border bg-ss-rule-bg px-4 py-3 text-sm text-ss-rule-icon">
                {error}
              </p>
            )}
            {pairs ? (
              <>
                <div role="tablist" aria-label="How to share" className="flex gap-1 self-start rounded-xl border border-ss-pine-700 bg-ss-pine-900 p-1">
                  {MODES.map(([m, label]) => (
                    <button
                      key={m}
                      role="tab"
                      aria-selected={mode === m}
                      onClick={() => setMode(m)}
                      className={`rounded-lg px-3.5 py-1.5 text-sm transition-colors ${
                        mode === m ? "bg-ss-pine-700 font-semibold text-ss-cream-100" : "text-ss-sage-400 hover:text-ss-cream-100"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {mode === "links" ? (
                  <>
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-2">
                      {names.map((giver) => (
                        <li key={giver} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-ss-pine-700 bg-ss-pine-900 p-1.5">
                          <span aria-hidden className="grid size-[30px] shrink-0 place-items-center rounded-full bg-ss-cranberry-500 font-ss-display text-sm font-semibold">
                            {initial(giver)}
                          </span>
                          <span className="flex min-w-0 flex-1 items-center gap-1.5">
                            <span className="truncate">{giver}</span>
                            {copied.has(giver) && (
                              <span title="Link copied" className="text-ss-gold-400">
                                <Icon name="check" size={14} />
                                <span className="sr-only">(link copied)</span>
                              </span>
                            )}
                          </span>
                          <button
                            onClick={() => copyLink(giver)}
                            aria-label={`Copy ${giver}'s link`}
                            className={`${btn} h-9 border border-ss-pine-500 px-3 text-sm hover:bg-ss-pine-700 active:bg-ss-pine-600`}
                          >
                            <Icon name={justCopied === giver ? "check" : "link"} size={14} />
                            <span aria-live="polite">{justCopied === giver ? "Copied" : copied.has(giver) ? "Copy again" : "Copy link"}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <Progress value={copied.size} max={names.length} label="Links copied" text={`${copied.size} of ${names.length} links copied`} />
                  </>
                ) : (
                  <>
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(max(140px,30%),1fr))] gap-3">
                      {names.map((giver) => (
                        <li key={giver}>
                          <Envelope giver={giver} receiver={pairs[giver]} open={revealed.has(giver)} onToggle={() => toggle(giver)} />
                        </li>
                      ))}
                    </ul>
                    <Progress value={peeked.size} max={names.length} label="Envelopes opened" text={`${peeked.size} of ${names.length} have peeked`} />
                  </>
                )}
              </>
            ) : (
              !error && (
                <p className="rounded-2xl border border-dashed border-ss-pine-600 px-6 py-12 text-center text-ss-sage-400">
                  {names.length < 2 ? "Add at least 2 people to draw." : "Ready. Draw pairs to seal the envelopes."}
                </p>
              )
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
