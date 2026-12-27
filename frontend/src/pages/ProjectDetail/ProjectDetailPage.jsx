import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import useTitle from "../../components/useTitle";
import Button from "../../components/ui/Button";
import CarouselControls, { SideArrows } from "../../components/ui/CarouselControls";
import ProjectCard from "../../components/ui/ProjectCard";
import PlaceholderPage from "../PlaceholderPage";

export default function ProjectDetailPage() {
  const { id } = useParams();
  return <Detail key={id} id={id} />; // a new project starts at its first picture
}

function Detail({ id }) {
  const { projects: all, copy = {} } = useContent();
  const p = all.find((x) => x.id === id);
  const [i, setI] = useState(0);
  useTitle(p ? p.title : "Project not found");

  if (!p) return <PlaceholderPage title="Project not found" notFound />;

  const slides = (p.photos || []).map((photo) => ({ photo }));
  const n = slides.length;
  const s = slides[i % n];
  const rows = [["Client", p.client], ["Location", p.place], ["Type", p.category], ["Duration", p.duration]].filter(([, v]) => v);
  const more = all.filter((x) => x.id !== p.id).slice(0, 3);

  return (
    <>
      <section className="wrap pt-6 lg:pt-10">
        <Link to="/projects" className="text-body inline-block font-bold text-gold-700 hover:text-ink">← {copy.allProjects || "All projects"}</Link>
        <h1 className="title-page mt-4">{p.title}</h1>
        <p className="text-body mt-2 text-muted">{p.category}{p.place && ` · ${p.place}`}</p>

        {slides.length > 0 && <div className="relative mt-8 aspect-video overflow-hidden rounded-2xl">
          <img src={s.photo} alt={`${p.title} view ${i + 1}`} className="h-full w-full object-cover" />
          {n > 1 && <SideArrows onPrev={() => setI((i + n - 1) % n)} onNext={() => setI((i + 1) % n)} label="image" />}
        </div>}
        {slides.length > 1 && <CarouselControls
          count={n}
          index={i % n}
          onSelect={setI}
          label="image"
          className="mt-6"
        />}
      </section>

      <section className="wrap grid gap-10 py-12 lg:grid-cols-2 lg:gap-[72px] lg:py-[104px]">
        <div>
          <h2 className="title-lg">{copy.projectOverview || "Overview"}</h2>
          <p className="text-body mt-4 text-muted">{p.overview || p.text}</p>
          {p.overview && p.text && <p className="text-body mt-4 font-bold">{copy.scopeOfWork || "Scope of work"}: {p.text}</p>}
          {p.highlights?.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {p.highlights.map((h) => (
                <li key={h} className="rounded-full bg-cream-100 px-3 text-[13px] leading-[26px] font-bold text-gold-700">{h}</li>
              ))}
            </ul>
          )}
          <Button to="/contact" className="mt-8">{copy.discussProject || "Discuss a similar project"}</Button>
        </div>

        <aside className="self-start rounded-2xl bg-white p-8 shadow-card">
          <h2 className="title-sm">{copy.atAGlance || "At a glance"}</h2>
          <dl className="mt-4 space-y-4">
            {rows.map(([k, v]) => (
              <div key={k} className="text-body grid grid-cols-[101px_1fr]">
                <dt className="text-muted">{k}</dt>
                <dd className="font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      {more.length > 0 && (
        <section className="bg-cream-50">
          <div className="wrap section-y">
            <h2 className="title-xl">More projects</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((x) => <ProjectCard key={x.id} project={x} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
