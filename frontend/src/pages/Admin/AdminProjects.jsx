import { useEffect, useState } from "react";
import { useContent } from "../../content/ContentContext";
import { deleteProject, saveSite } from "../../content/api";
import Blueprint from "../../components/ui/Blueprint";
import Button from "../../components/ui/Button";
import { categoryVariant } from "../../data/siteData";
import Status from "./Status";
import useSave from "./useSave";

export default function AdminProjects() {
  const { projects, company, copy, steps } = useContent();
  const editableProjects = projects.filter((project) => project.editable);
  const { save, busy, status } = useSave();
  const [order, setOrder] = useState(() => {
    const ids = copy.projectOrder || [];
    return [...ids.filter((id) => projects.some((project) => project.id === id)), ...projects.map((project) => project.id).filter((id) => !ids.includes(id))];
  });
  const [dragging, setDragging] = useState(null);

  useEffect(() => {
    const ids = copy.projectOrder || [];
    setOrder([...ids.filter((id) => projects.some((project) => project.id === id)), ...projects.map((project) => project.id).filter((id) => !ids.includes(id))]);
  }, [projects, copy]);

  const orderedProjects = [...editableProjects].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  function moveProject(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return;
    setOrder((current) => {
      const next = [...current];
      const from = next.indexOf(fromId);
      const to = next.indexOf(toId);
      if (from < 0 || to < 0) return current;
      next.splice(from, 1);
      next.splice(to, 0, fromId);
      return next;
    });
  }

  function submit(event) {
    event.preventDefault();
    const nextCopy = { ...copy, projectOrder: order };
    delete nextCopy.featuredProjectFirst;
    save(() => saveSite({ company, copy: nextCopy, steps }), "Project order saved.");
  }

  function remove(p) {
    if (window.confirm(`Delete the project “${p.title}” and its photos?`)) {
      save(() => deleteProject(p.id), `“${p.title}” was deleted.`);
    }
  }

  return (
    <div className="space-y-8">
      <form className="rounded-2xl bg-white p-6 shadow-card md:p-8" onSubmit={submit}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><h2 className="title-md">Managed projects ({editableProjects.length})</h2><p className="mt-1 text-sm text-muted">Drag projects to set their order in the home page Featured Projects carousel.</p></div>
          <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>Save project order</Button><Button to="/admin/projects/new" variant="outline">+ New project</Button></div>
        </div>
        {editableProjects.length ? (
          <ul className="mt-4 divide-y divide-line rounded border border-line">
            {orderedProjects.map((p, i) => (
            <li key={p.id} draggable onDragStart={() => setDragging(p.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => { moveProject(dragging, p.id); setDragging(null); }} onDragEnd={() => setDragging(null)} className={`flex flex-wrap items-center gap-4 p-4 ${dragging === p.id ? "opacity-50" : ""}`}>
              <span aria-hidden="true" className="cursor-grab select-none text-xl text-muted">⠿</span>
              <Blueprint variant={categoryVariant[p.category]} photo={p.photos[0]} label={p.title} className="h-16 w-24 rounded" />
              <div className="min-w-40 flex-1">
                <p className="text-body font-bold">{i + 1}. {p.title}</p>
                <p className="text-[13px] leading-[22px] text-muted">
                  {p.category}{p.place && ` · ${p.place}`} · {p.photos.length ? `${p.photos.length} photo(s)` : "no photos yet"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button to={`/admin/projects/${encodeURIComponent(p.id)}`} variant="outline" size="sm" aria-label={`Edit ${p.title}`}>Edit</Button>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => remove(p)} aria-label={`Delete ${p.title}`}>Delete</Button>
              </div>
            </li>
            ))}
          </ul>
        ) : <p className="mt-4 text-body text-muted">No projects yet. Add your first one.</p>}
        {editableProjects.length > 0 && <div className="mt-6"><Status busy={busy} status={status} /></div>}
      </form>
      {editableProjects.length === 0 && <Status busy={busy} status={status} />}
    </div>
  );
}
