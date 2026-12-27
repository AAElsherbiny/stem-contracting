import { useEffect, useState } from "react";
import { useContent } from "../../../content/ContentContext";
import Button from "../../../components/ui/Button";
import Blueprint from "../../../components/ui/Blueprint";
import CarouselControls, { SideArrows } from "../../../components/ui/CarouselControls";

export const DEFAULT_SLIDE_SECONDS = 5;

export default function Hero() {
  const [index, setI] = useState(0);
  const { slider: photos, company, services, copy = {} } = useContent();
  const n = Math.max(1, photos.length);
  const i = index % n;
  const title = copy.heroTitle || company.tagline || company.brandName || company.name || "";
  const text = copy.heroText ?? company.story ?? "";
  // Set in the admin panel. 0 turns the automatic change off.
  const seconds = Number(copy.sliderSeconds ?? DEFAULT_SLIDE_SECONDS);
  const [paused, setPaused] = useState(false);
  const prev = () => setI((i + n - 1) % n);
  const next = () => setI((i + 1) % n);
  // With several slides, keep the text clear of the side arrows.
  const sides = n > 1 ? "px-14 md:px-24" : "";

  // Restarts on every change, so a slide picked by hand also stays for the full time.
  useEffect(() => {
    if (n < 2 || !(seconds > 0) || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setI((i + 1) % n), seconds * 1000);
    return () => clearTimeout(timer);
  }, [i, n, seconds, paused]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured services"
      // Waits while a keyboard user is on something inside the slider.
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
      className="relative flex min-h-[640px] flex-col justify-between overflow-hidden bg-ink text-white"
    >
      {/* Slider photos (or a line drawing) fill the whole hero and slide sideways */}
      <div className="absolute inset-0 flex transition-transform duration-700 ease-in-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {(photos.length ? photos : [null]).map((photo, slide) => (
          <div key={photo ?? "drawing"} aria-hidden={slide !== i} className="h-full w-full shrink-0">
            <Blueprint variant="building" photo={photo} label={title} className="h-full w-full" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-linear-to-r from-ink/90 via-ink/60 to-ink/10 max-md:bg-linear-to-t max-md:from-ink/90 max-md:via-ink/70 max-md:to-ink/30" aria-hidden="true" />

      <div className={`wrap relative flex w-full flex-1 items-center py-16 ${sides}`}>
        <div className="max-w-[627px]">
          <h1 className="font-display text-[clamp(2.5rem,6.2vw,4.75rem)] leading-[1.06] font-semibold tracking-[-0.01em] whitespace-pre-line capitalize">
            {title}
          </h1>
          {text && <p className="text-lead mt-6 max-w-[603px] whitespace-pre-line text-white/85">{text}</p>}

          <div className="mt-6 flex flex-wrap gap-4">
            {services.length > 0 && <Button to="/services">{copy.heroExplore || "Explore services"}</Button>}
            <Button to="/contact" variant="outline" className="border-white text-white hover:bg-white/15">
              {copy.contactUs || "Contact us"}
            </Button>
          </div>
        </div>
      </div>

      <div className={`wrap relative w-full pb-8 ${sides}`}>
        {n > 1 && <CarouselControls count={n} index={i} onSelect={setI} label="slide" />}
      </div>
      {n > 1 && <SideArrows onPrev={prev} onNext={next} label="slide" />}
    </section>
  );
}
