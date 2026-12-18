import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import { createService, updateService } from "../../content/api";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import Status from "./Status";
import useSave from "./useSave";

const NEW_CATEGORY = "__new__";

export default function AdminServiceForm() {
  const { id } = useParams();
  const { services } = useContent();
  const service = services.find((item) => (item.id || item.slug) === id);
  if (id && !service) return <p className="text-body">Service not found. <Link to="/admin/services" className="font-bold underline">Back to all services</Link></p>;
  return <Form key={id || "new"} service={service} services={services} />;
}

function Form({ service, services }) {
  const navigate = useNavigate();
  const { save, busy, status } = useSave();
  const categories = [...new Set(services.map((item) => item.category).filter(Boolean))].sort();
  const [category, setCategory] = useState(service?.category || categories[0] || NEW_CATEGORY);
  const addingCategory = category === NEW_CATEGORY;
  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const ok = await save(() => service ? updateService(service.id || service.slug, values) : createService(values));
    if (ok) navigate("/admin/services");
  }
  return <form onSubmit={submit} className="max-w-3xl space-y-6 rounded-2xl bg-white p-6 shadow-card md:p-8">
    <h2 className="title-md">{service ? `Edit: ${service.name}` : "New service"}</h2>
    <Field label="Service name" name="name" defaultValue={service?.name} maxLength={160} required />
    <div className="space-y-3">
      <Field label="Category" as="select" value={category} onChange={(event) => setCategory(event.target.value)}>
        {categories.map((item) => <option key={item} value={item}>{item}</option>)}<option value={NEW_CATEGORY}>+ Add new category…</option>
      </Field>
      {addingCategory && <Field label="New category name" name="category" maxLength={100} required autoFocus />}
      {!addingCategory && <input type="hidden" name="category" value={category} />}
    </div>
    <Field label="Description" as="textarea" name="description" defaultValue={service?.description} maxLength={2000} className="[&_textarea]:min-h-[150px]" />
    <div className="flex flex-wrap gap-4"><Button type="submit" disabled={busy}>{service ? "Save changes" : "Publish service"}</Button><Button to="/admin/services" variant="outline">Cancel</Button></div>
    <Status busy={busy} status={status} />
  </form>;
}
