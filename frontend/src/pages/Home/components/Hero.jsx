import { useState } from "react";
import { useContent } from "../../../content/ContentContext";
import Button from "../../../components/ui/Button";
import Blueprint from "../../../components/ui/Blueprint";
import CarouselControls from "../../../components/ui/CarouselControls";

export default function Hero() {
  const [index, setI] = useState(0);
  const { slider: photos, company, services, copy = {} } = useContent();
  const n = Math.max(1, photos.length);
  const i = index % n;
  const title = copy.heroTitle || company.tagline || company.brandName || company.name || "";
  const text = copy.heroText ?? company.story ?? "";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured services"
      className="relative flex min-h-[640px] flex-col justify-between overflow-hidden bg-ink text-white"
    >
      {/* Slider photo (or line drawing) fills the whole hero, with a gradient for text legibility */}
      <Blueprint
        key={i}
        variant="building"
        photo={photos[i]}
        label={title}
        className="absolute inset-0 h-full w-full"
      />
      <div className="absolute inset-0 bg-linear-to-r from-ink/90 via-ink/60 to-ink/10 max-md:bg-linear-to-t max-md:from-ink/90 max-md:via-ink/70 max-md:to-ink/30" aria-hidden="true" />

      <div className="wrap relative flex w-full flex-1 items-center py-16">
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

      <div className="wrap relative w-full pb-8">
        {n > 1 && (
          <CarouselControls
            count={n}
            index={i}
            onSelect={setI}
            onPrev={() => setI((i + n - 1) % n)}
            onNext={() => setI((i + 1) % n)}
            label="slide"
          />
        )}
      </div>
    </section>
  );
}
