import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../../../content/ContentContext";
import SectionHead from "../../../components/ui/SectionHead";
import ProjectCard from "../../../components/ui/ProjectCard";
import CarouselControls from "../../../components/ui/CarouselControls";

const GAP = 24;

export default function FeaturedProjects() {
  const { projects, copy = {} } = useContent();
  const order = copy.projectOrder || [];
  const list = order.length
    ? [...projects].sort((a, b) => {
      const ai = order.indexOf(a.id);
      const bi = order.indexOf(b.id);
      return (ai < 0 ? order.length : ai) - (bi < 0 ? order.length : bi);
    })
    : projects;
  const track = useRef(null);
  const [index, setIndex] = useState(0);

  const step = () => (track.current?.children[0]?.offsetWidth ?? 0) + GAP;
  // With several cards in view, the last ones cannot scroll to the left edge.
  const [visible, setVisible] = useState(1);
  const positions = Math.max(1, list.length - visible + 1);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const s = step();
      if (s <= GAP) return;
      setVisible(Math.max(1, Math.round((el.clientWidth + GAP) / s)));
      setIndex(Math.round(el.scrollLeft / s));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [list.length]);

  const go = (i) => {
    const n = (i + positions) % positions;
    track.current?.scrollTo({ left: n * step(), behavior: "smooth" });
    setIndex(n);
  };
  const onScroll = () => {
    const s = step();
    if (s > GAP) setIndex(Math.round(track.current.scrollLeft / s));
  };

  if (!list.length) return null;

  return (
    <section className="wrap section-y" aria-roledescription="carousel" aria-label="Featured projects">
      <SectionHead title={copy.featuredProjectsTitle || "Featured projects"}>
        <Link to="/projects" className="text-body font-bold text-gold-700 underline hover:text-ink">{copy.allProjects || "All projects"}</Link>
      </SectionHead>

      <div
        ref={track}
        onScroll={onScroll}
        className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {list.map((p) => (
          <ProjectCard
            key={p.id}
            project={p}
            className="shrink-0 snap-start basis-full md:basis-[calc((100%-24px)/2)] lg:basis-[calc((100%-48px)/3)]"
          />
        ))}
      </div>

      {positions > 1 && (
        <CarouselControls
          count={positions}
          index={Math.min(index, positions - 1)}
          onSelect={go}
          onPrev={() => go(index - 1)}
          onNext={() => go(index + 1)}
          label="project"
          className="mt-6"
        />
      )}
    </section>
  );
}
