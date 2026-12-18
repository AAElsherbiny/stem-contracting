import { useContent } from "../../content/ContentContext";
import { addServiceCategoryPhoto, deleteService, removeServiceCategoryPhoto, reorderServices } from "../../content/api";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import PhotoSlot from "./PhotoSlot";
import Section, { SaveBar } from "./Section";
import Status from "./Status";
import useReorder, { rowClass } from "./useReorder";
import useSave from "./useSave";
import ViewPage from "./ViewPage";

export default function AdminServices() {
  const { services, serviceCategoryPhotos = {} } = useContent();
  const { save, busy, status } = useSave();
  const photoSaver = useSave();
  const categories = [...new Set(services.map((service) => service.category).filter(Boolean))];
  const { order, dirty, discard, dragging, dragProps, moveButtons } = useReorder(services);

  function saveOrder(event) {
    event.preventDefault();
    save(() => reorderServices(order.map((service) => service.id)), "Service order saved.");
  }

  function remove(service) {
    if (window.confirm(`Delete the service “${service.name}”? This cannot be undone.`)) save(() => deleteService(service.id), `“${service.name}” was deleted.`);
  }

  return (
    <>
      <PageHeader title="Services">Shown on the Services page, the home page and in the contact forms. <ViewPage to="/services" /></PageHeader>

      <form onSubmit={saveOrder}>
        <Section
          title={`All services (${services.length})`}
          note="Drag services or use the arrows, then save the order."
          actions={<Button to="/admin/services/new" variant="outline">+ New service</Button>}
        >
          {services.length ? (
            <ul className="space-y-4">
              {order.map((service, i) => (
                <li key={service.id} {...dragProps(service.id)} className={rowClass(dragging === service.id)}>
                  <span aria-hidden="true" className="cursor-grab text-xl text-muted select-none">⠿</span>
                  <div className="min-w-40 flex-1">
                    <p className="text-[13px] leading-[23px] font-bold text-gold-700">{service.category}</p>
                    <h3 className="text-body font-bold">{i + 1}. {service.name}</h3>
                    {service.description && <p className="mt-1 line-clamp-2 text-[15px] leading-[26px] text-muted">{service.description}</p>}
                  </div>
                  {moveButtons(service.id, service.name)}
                  <div className="flex gap-2">
                    <Button to={`/admin/services/${encodeURIComponent(service.id)}`} variant="outline" size="sm" aria-label={`Edit ${service.name}`}>Edit</Button>
                    <Button variant="danger" size="sm" disabled={busy} onClick={() => remove(service)} aria-label={`Delete ${service.name}`}>Delete</Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-body text-muted">No services yet. Add your first one.</p>}
        </Section>
        <SaveBar sticky label="Save service order" busy={busy} status={status} dirty={dirty} discard={discard} />
      </form>

      <Section title="Category photos" note="One photo for each category, shown with all of its services.">
        {categories.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <PhotoSlot
                key={category}
                title={category}
                photo={serviceCategoryPhotos[category]?.[0]}
                saver={photoSaver}
                onUpload={(file) => addServiceCategoryPhoto(category, file)}
                onRemove={(url) => removeServiceCategoryPhoto(category, url)}
              />
            ))}
          </div>
        ) : <p className="text-body text-muted">Add a service before uploading category photos.</p>}
        <Status busy={photoSaver.busy} status={photoSaver.status} />
      </Section>
    </>
  );
}
