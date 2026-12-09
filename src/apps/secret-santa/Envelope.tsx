import { Icon } from "./icons";

export const initial = (name: string) => name[0].toUpperCase();

export function Envelope({ giver, receiver, open, onToggle }: { giver: string; receiver: string; open: boolean; onToggle: () => void }) {
  const face = "absolute inset-0 overflow-hidden rounded-2xl p-[18px] backface-hidden";
  return (
    <button onClick={onToggle} aria-pressed={open} className="group block h-[168px] w-full rounded-2xl text-left perspective-[1000px]">
      <span
        className={`relative block size-full transition-transform duration-600 ease-[cubic-bezier(0.3,1.3,0.5,1)] transform-3d motion-reduce:duration-0 ${
          open ? "rotate-y-180" : "group-hover:-translate-y-0.5"
        }`}
      >
        {/* sealed side */}
        <span aria-hidden={open} className={`${face} bg-ss-cream-100 text-ss-pine-900`}>
          <span aria-hidden className="absolute inset-x-0 top-0 h-16 bg-ss-cream-200 [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          <span
            aria-hidden
            className="absolute top-11 left-1/2 grid size-10 -translate-x-1/2 place-items-center rounded-full bg-ss-cranberry-500 font-ss-display text-base font-semibold text-ss-cream-100"
          >
            {initial(giver)}
          </span>
          <span className="absolute inset-x-[18px] bottom-[18px]">
            <span className="block truncate font-ss-display text-[22px] font-semibold">{giver}</span>
            <span className="flex items-center gap-1.5 text-[13px] text-ss-ink-green">
              <Icon name="lock" size={14} />
              Sealed · tap to open
            </span>
          </span>
        </span>
        {/* revealed side */}
        <span aria-hidden={!open} className={`${face} flex rotate-y-180 flex-col justify-between bg-ss-cranberry-500 text-ss-cream-50`}>
          <span className="flex items-center gap-2 text-sm">
            <span aria-hidden className="grid size-[30px] shrink-0 place-items-center rounded-full bg-ss-cream-100 font-ss-display font-semibold text-ss-cranberry-600">
              {initial(giver)}
            </span>
            <span className="truncate">{giver} gives to</span>
          </span>
          <span className="truncate font-ss-display text-[30px] leading-none font-semibold">{receiver}</span>
          <span className="flex items-center gap-1.5 text-xs text-ss-blush">
            <Icon name="gift" className="text-ss-gold-300" />
            Tap to seal again
          </span>
        </span>
      </span>
    </button>
  );
}
