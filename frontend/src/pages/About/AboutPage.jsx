import { Link } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import Blueprint from "../../components/ui/Blueprint";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import { categoryVariant } from "../../data/siteData";

const section = "wrap py-12 lg:py-[88px]";

export default function AboutPage() {
  const { company, story, projects, copy = {} } = useContent();
  const values = company.coreValues || [];
  const reasons = company.whyClientsChooseUs || [];

  return (
    <>
      <PageHeader tabTitle="About" title={company.name || "About us"}>{company.tagline}</PageHeader>

      {company.story && (
        <section className={`${section} grid items-center gap-10 md:grid-cols-2`}>
          <Blueprint variant="building" photo={story[0]} label={company.name || "Company story"} className="aspect-[4/3] w-full rounded-lg" />
          <div>
            <h2 className="title-lg">{copy.ourStory || "Our story"}</h2>
            <p className="text-body mt-4 text-muted">{company.story}</p>
            {company.founded && <p className="text-body mt-4 text-muted">Founded in {company.founded} · {company.headquarters}</p>}
          </div>
        </section>
      )}

      {(company.vision || company.mission) && (
        <section className="bg-cream-50">
          <div className={`${section} grid gap-10 md:grid-cols-2`}>
            {company.vision && <article><h2 className="title-lg">{copy.vision || "Vision"}</h2><p className="text-body mt-4 text-muted">{company.vision}</p></article>}
            {company.mission && <article><h2 className="title-lg">{copy.mission || "Mission"}</h2><p className="text-body mt-4 text-muted">{company.mission}</p></article>}
          </div>
        </section>
      )}

      {values.length > 0 && (
        <section className={section}>
          <h2 className="title-lg">{copy.coreValues || "Core values"}</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value) => <li key={value.title} className="rounded-lg bg-white p-6 shadow-card"><h3 className="text-body font-bold capitalize">{value.title}</h3><p className="text-body mt-2 text-muted">{value.description}</p></li>)}
          </ul>
        </section>
      )}

      {reasons.length > 0 && (
        <section className="bg-cream-50">
          <div className={section}>
            <h2 className="title-lg">{copy.whyChooseUs || "Why clients choose us"}</h2>
            <ul className="text-body mt-6 list-disc space-y-3 ps-6 text-muted">{reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className={section}>
          <div className="flex items-end justify-between gap-4"><h2 className="title-lg">{copy.aboutProjectsTitle || "Our projects"}</h2><Link to="/projects" className="text-body font-bold text-gold-700 underline">{copy.aboutAllProjects || "All projects"}</Link></div>
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {projects.slice(0, 4).map((project) => <li key={project.id}><Link to={`/projects/${encodeURIComponent(project.id)}`} className="block overflow-hidden rounded-lg bg-white text-center shadow-card"><Blueprint variant={categoryVariant[project.category] || "building"} photo={project.photos[0]} label={project.title} className="aspect-[3/2] w-full" /><span className="block p-3 font-semibold capitalize">{project.title}</span></Link></li>)}
          </ul>
        </section>
      )}

      <section className="bg-cream-100 px-4 py-16 text-center">
        <h2 className="title-xl">{copy.aboutCtaTitle || company.tagline || company.name}</h2>
        <Button to="/contact" className="mt-8">{copy.contactUs || "Contact us"}</Button>
      </section>
    </>
  );
}
