import { useEffect, useState } from "react";
import { useContent } from "../../content/ContentContext";
import { addServiceCategoryPhoto, deleteService, removeServiceCategoryPhoto, reorderServices } from "../../content/api";
import Button from "../../components/ui/Button";
import Status from "./Status";
import useSave from "./useSave";

export default function AdminServices({ heading = "Managed services" }) {
  const { services, serviceCategoryPhotos = {} } = useContent();
  const { save, busy, status } = useSave();
  const categories = [...new Set(services.map((service) => service.category).filter(Boolean))].sort();
  const [order, setOrder] = useState(() => services.map((service) => service.id || service.slug));
  const [dragging, setDragging] = useState(null);
  useEffect(() => setOrder(services.map((service) => service.id || service.slug)), [services]);
  const orderedServices = [...services].sort((a, b) => order.indexOf(a.id || a.slug) - order.indexOf(b.id || b.slug));

  function moveService(fromId, toId) {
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

  function saveOrder(event) {
    event.preventDefault();
    save(() => reorderServices(order), "Service order saved.");
  }
  function remove(service) {
    if (window.confirm(`Delete the service “${service.name}”?`)) save(() => deleteService(service.id || service.slug), `“${service.name}” was deleted.`);
  }
  return <>
    <section className="mb-8 rounded-2xl bg-white p-6 shadow-card md:p-8">
      <h2 className="title-md">Service category photos</h2>
      <p className="text-body mt-2 mb-6 text-muted">Upload one shared photo for each service category. All services in that category use the same photo.</p>
      {categories.length ? <div className="space-y-6">{categories.map((category) => <CategoryPhotos key={category} category={category} photos={serviceCategoryPhotos[category] || []} />)}</div> : <p className="text-body text-muted">Add a service before uploading category photos.</p>}
    </section>
    <form onSubmit={saveOrder}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="title-md">{heading} ({services.length})</h2><p className="mt-1 text-sm text-muted">Drag services into the order you want them displayed.</p></div>
        <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>Save service order</Button><Button to="/admin/services/new" variant="outline">+ New service</Button></div>
      </div>
      <Status busy={busy} status={status} />
      {services.length ? <ul className="mt-4 divide-y divide-line rounded border border-line">
      {orderedServices.map((service, index) => <li key={service.id || service.slug} draggable onDragStart={() => setDragging(service.id || service.slug)} onDragOver={(event) => event.preventDefault()} onDrop={() => { moveService(dragging, service.id || service.slug); setDragging(null); }} onDragEnd={() => setDragging(null)} className={`flex flex-wrap items-center gap-4 p-4 ${dragging === (service.id || service.slug) ? "opacity-50" : ""}`}>
        <span aria-hidden="true" className="cursor-grab select-none text-xl text-muted">⠿</span>
        <div className="min-w-40 flex-1"><p className="text-body font-bold">{index + 1}. {service.name}</p><p className="text-[13px] leading-[22px] text-muted">{service.category}</p>{service.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{service.description}</p>}</div>
        <div className="flex gap-2"><Button to={`/admin/services/${encodeURIComponent(service.id || service.slug)}`} variant="outline" size="sm">Edit</Button><Button variant="outline" size="sm" disabled={busy} onClick={() => remove(service)}>Delete</Button></div>
      </li>)}</ul> : <p className="text-body mt-4 text-muted">No services yet. Add your first one.</p>}
    </form>
    <p className="mt-6 text-sm text-muted">Changes appear on the Services page and in the inquiry form.</p>
  </>;
}

function CategoryPhotos({ category, photos }) {
  const { save, busy, status } = useSave();
  const photo = photos[0];
  function upload(file) {
    if (file) save(() => addServiceCategoryPhoto(category, file), photo ? "Category photo replaced." : "Category photo uploaded.");
  }
  return <div className="border-t border-line pt-5 first:border-0 first:pt-0">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="text-body font-bold">{category}</h3><span className="text-sm text-muted">Shared by every service in this category</span></div>
    <div className="flex flex-wrap items-center gap-4">
      {photo ? <img src={photo} alt={`${category} services`} className="h-28 w-44 rounded border border-line object-cover" /> : <div className="flex h-28 w-44 items-center justify-center rounded border border-dashed border-line bg-cream-50 text-sm text-muted">No photo uploaded</div>}
      <label className="inline-flex h-11 cursor-pointer items-center rounded border border-ink px-6 text-[15px] font-bold hover:bg-cream-100">
        {photo ? "Replace photo" : "Upload photo"}
        <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" disabled={busy} onChange={(event) => { upload(event.target.files?.[0]); event.target.value = ""; }} />
      </label>
      {photo && <Button variant="outline" size="sm" disabled={busy} onClick={() => save(() => removeServiceCategoryPhoto(category, photo), "Category photo removed.")}>Remove photo</Button>}
    </div>
    <Status busy={busy} status={status} />
  </div>;
}
