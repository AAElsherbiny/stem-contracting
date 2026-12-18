import { useSearchParams } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import PageHeader from "../../components/ui/PageHeader";
import ProjectCard from "../../components/ui/ProjectCard";

export default function ProjectsPage() {
  const { projects: all, copy = {} } = useContent();
  const categories = ["All", ...new Set(all.map((project) => project.category).filter(Boolean))];
  // Kept in the address, so the filter is still on after opening a project and going back.
  const [params, setParams] = useSearchParams();
  const asked = params.get("category");
  const filter = categories.includes(asked) ? asked : "All";
  const setFilter = (c) => setParams(c === "All" ? {} : { category: c }, { replace: true, state: { keepScroll: true } });
  const shown = filter === "All" ? all : all.filter((p) => p.category === filter);

  return (
    <>
      <PageHeader title={copy.projectsTitle || "Our projects"}>{copy.projectsIntro || "Select any project to see its full details."}</PageHeader>

      <section className="wrap py-12 lg:py-[104px]">
        <div role="group" aria-label="Filter projects by type" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
              className={`h-11 rounded-full border px-[25px] text-[15px] leading-5 font-bold transition-colors ${
                filter === c ? "border-gold-500 bg-gold-500" : "border-line bg-white hover:bg-cream-100"
              }`}
            >
              {c} ({c === "All" ? all.length : all.filter((p) => p.category === c).length})
            </button>
          ))}
        </div>

        {shown.length ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p) => <ProjectCard key={p.id} project={p} photoLoading="lazy" />)}
          </div>
        ) : (
          <p className="text-body mt-8 text-muted">No projects in this category yet.</p>
        )}
      </section>
    </>
  );
}
