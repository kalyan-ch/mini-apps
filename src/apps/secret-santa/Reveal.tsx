"use client";

import { useState, useSyncExternalStore } from "react";
import { Envelope } from "./Envelope";
import { decodeMatch } from "./link";

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

export default function Reveal() {
  // The fragment only exists in the browser; null while prerendering.
  const hash = useSyncExternalStore(subscribe, () => location.hash.slice(1), () => null);
  const [open, setOpen] = useState(false);

  if (hash === null) return null;
  const match = decodeMatch(hash);

  if (!match)
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="font-ss-display text-3xl font-semibold">This link doesn&apos;t work</h1>
        <p className="mt-3 text-ss-sage-400">It may be incomplete. Ask your organizer to send it again.</p>
      </div>
    );

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6 py-4">
      <div>
        <p className="text-xs font-semibold tracking-[0.22em] text-ss-gold-400 uppercase">Secret Santa</p>
        <h1 className="mt-1.5 font-ss-display text-[clamp(40px,10vw,52px)] leading-[1.05] font-semibold">Hi {match.giver}</h1>
        <p className="mt-2 text-ss-sage-400">Your match is sealed inside. Check that no one is looking, then tap to open.</p>
      </div>
      <Envelope giver={match.giver} receiver={match.receiver} open={open} onToggle={() => setOpen(!open)} />
      <p className="text-center text-sm text-ss-sage-500">Keep this link to yourself.</p>
    </div>
  );
}
