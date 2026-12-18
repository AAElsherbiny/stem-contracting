import { useContent } from "../../content/ContentContext";
import { deleteProject, saveSite } from "../../content/api";
import Blueprint from "../../components/ui/Blueprint";
import Button from "../../components/ui/Button";
import { categoryVariant } from "../../data/siteData";
import PageHeader from "../../components/ui/PageHeader";
import Section, { SaveBar } from "./Section";
import useReorder, { rowClass } from "./useReorder";
import useSave from "./useSave";
import ViewPage from "./ViewPage";

export default function AdminProjects() {
  const { projects, company, copy } = useContent();
  const { save, busy, status } = useSave();
  const { order, dirty, discard, dragging, dragProps, moveButtons } = useReorder(projects);

  function submit(event) {
    event.preventDefault();
    const nextCopy = { ...copy, projectOrder: order.map((project) => project.id) };
    delete nextCopy.featuredProjectFirst;
    save(() => saveSite({ company, copy: nextCopy }), "Project order saved.");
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
          title={`All projects (${projects.length})`}
          note="Drag projects or use the arrows, then save the order."
          actions={<Button to="/admin/projects/new" variant="outline">+ New project</Button>}
        >
          {projects.length ? (
            <ul className="space-y-4">
              {order.map((p, i) => (
                <li key={p.id} {...dragProps(p.id)} className={rowClass(dragging === p.id)}>
                  <span aria-hidden="true" className="cursor-grab text-xl text-muted select-none">⠿</span>
                  <Blueprint variant={categoryVariant[p.category]} photo={p.photos[0]} label={p.title} className="h-20 w-30 rounded-lg" />
                  <div className="min-w-40 flex-1">
                    <p className="text-[13px] leading-[23px] font-bold text-gold-700">{p.category}{p.place && ` · ${p.place}`}</p>
                    <h3 className="text-body font-bold">{i + 1}. {p.title}</h3>
                    <p className="text-[15px] leading-[26px] text-muted">{p.photos.length ? `${p.photos.length} photo(s)` : "No photos yet"}</p>
                  </div>
                  {moveButtons(p.id, p.title)}
                  <div className="flex gap-2">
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
