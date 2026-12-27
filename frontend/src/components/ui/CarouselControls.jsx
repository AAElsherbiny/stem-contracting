const chevron = (d, size = 20) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const arrow =
  "flex h-11 w-11 items-center justify-center rounded border border-line bg-white text-ink transition-colors hover:bg-cream-100";

const sideArrow =
  "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white transition-colors hover:bg-black/55 focus-visible:outline-white md:h-16 md:w-16";

// Large see-through previous/next buttons on the two sides of a picture (Hero, Project detail).
// The parent must be positioned.
export function SideArrows({ onPrev, onNext, label = "slide" }) {
  return (
    <>
      <button type="button" onClick={onPrev} aria-label={`Previous ${label}`} className={`${sideArrow} left-2 md:left-4`}>{chevron("M15 6l-6 6 6 6", 32)}</button>
      <button type="button" onClick={onNext} aria-label={`Next ${label}`} className={`${sideArrow} right-2 md:right-4`}>{chevron("M9 6l6 6-6 6", 32)}</button>
    </>
  );
}

const MAX_DASHES = 8;

// Dashes (or a counter when there are many) on the left, previous/next on the right (Featured projects).
// Without onPrev and onNext only the dashes are shown; use SideArrows for the buttons then.
export default function CarouselControls({ count, index, onSelect, onPrev, onNext, label = "slide", className = "" }) {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      {count > MAX_DASHES ? <p aria-live="polite" className="text-[15px] font-bold">{index + 1} / {count}</p> : <div className="flex min-w-0 flex-wrap gap-0.5">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Go to ${label} ${i + 1}`}
            aria-current={i === index}
            className="flex h-11 w-9 items-center justify-center sm:w-11"
          >
            <span className={`h-1 transition-all ${i === index ? "w-[34px] bg-gold-500" : "w-[22px] bg-[#948f84]"}`} />
          </button>
        ))}
      </div>}
      {onPrev && onNext && <div className="flex shrink-0 gap-2">
        <button type="button" onClick={onPrev} aria-label={`Previous ${label}`} className={arrow}>{chevron("M15 6l-6 6 6 6")}</button>
        <button type="button" onClick={onNext} aria-label={`Next ${label}`} className={arrow}>{chevron("M9 6l6 6-6 6")}</button>
      </div>}
    </div>
  );
}
