import { useContent } from "../../content/ContentContext";
import { deleteProject, saveSite, setProjectHidden } from "../../content/api";
import Blueprint from "../../components/ui/Blueprint";
import Button from "../../components/ui/Button";
import { categoryVariant } from "../../data/siteData";
import PageHeader from "../../components/ui/PageHeader";
import Section, { SaveBar } from "./Section";
import useReorder, { rowClass } from "./useReorder";
import useSave from "./useSave";
import ViewPage from "./ViewPage";

export default function AdminProjects() {
  const { allProjects: projects, company, copy } = useContent();
  const { save, busy, status } = useSave();
  const { order, dirty, discard, dragging, dragProps, moveButtons } = useReorder(projects);
  const hiddenCount = projects.filter((p) => p.hidden).length;

  function submit(event) {
    event.preventDefault();
    const nextCopy = { ...copy, projectOrder: order.map((project) => project.id) };
    delete nextCopy.featuredProjectFirst;
    save(() => saveSite({ company, copy: nextCopy }), "Project order saved.");
  }

  function toggle(p) {
    save(() => setProjectHidden(p.id, !p.hidden), p.hidden ? `“${p.title}” is shown on the website.` : `“${p.title}” is hidden from the website.`);
  }

  function remove(p) {
    if (window.confirm(`Delete the project “${p.title}” and its photos? This cannot be undone.`)) {
      save(() => deleteProject(p.id), `“${p.title}” was deleted.`);
    }
  }

  return (
    <>
      <PageHeader title="Projects">Shown on the Projects page, the home page and the About page. <ViewPage to="/projects" /></PageHeader>

      <form onSubmit={submit}>
        <Section
          title={`All projects (${projects.length}${hiddenCount ? `, ${hiddenCount} hidden` : ""})`}
          note="Drag projects or use the arrows, then save the order. The green Shown or red Hidden button changes this straight away."
          actions={<Button to="/admin/projects/new" variant="outline">+ New project</Button>}
        >
          {projects.length ? (
            <ul className="space-y-4">
              {order.map((p, i) => (
                <li key={p.id} {...dragProps(p.id)} className={rowClass(dragging === p.id)}>
                  <span aria-hidden="true" className="cursor-grab text-xl text-muted select-none">⠿</span>
                  <Blueprint variant={categoryVariant[p.category]} photo={p.photos[0]} label={p.title} className={`h-20 w-30 rounded-lg ${p.hidden ? "opacity-50" : ""}`} />
                  <div className="min-w-40 flex-1">
                    <p className="text-[13px] leading-[23px] font-bold text-gold-700">{p.category}{p.place && ` · ${p.place}`}</p>
                    <h3 className="text-body font-bold">{i + 1}. {p.title}</h3>
                    <p className="text-[15px] leading-[26px] text-muted">{p.photos.length ? `${p.photos.length} photo(s)` : "No photos yet"}{p.hidden && <strong className="text-ink"> · Hidden from the website</strong>}</p>
                  </div>
                  {moveButtons(p.id, p.title)}
                  <div className="flex flex-wrap gap-2">
                    <Button variant={p.hidden ? "hidden" : "shown"} size="sm" className="w-32" disabled={busy} onClick={() => toggle(p)} title={p.hidden ? "Select to show on the website" : "Select to hide from the website"} aria-label={`${p.hidden ? "Hidden" : "Shown"}: ${p.hidden ? "show" : "hide"} ${p.title}`}>{p.hidden ? "✕ Hidden" : "✓ Shown"}</Button>
                    <Button to={`/admin/projects/${encodeURIComponent(p.id)}`} variant="outline" size="sm" aria-label={`Edit ${p.title}`}>Edit</Button>
                    <Button variant="danger" size="sm" disabled={busy} onClick={() => remove(p)} aria-label={`Delete ${p.title}`}>Delete</Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-body text-muted">No projects yet. Add your first one.</p>}
        </Section>
        <SaveBar sticky label="Save project order" busy={busy} status={status} dirty={dirty} discard={discard} />
      </form>
    </>
  );
}
