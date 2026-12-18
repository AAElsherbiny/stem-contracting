import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import { createService, updateService } from "../../content/api";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import Section, { SaveBar, narrow } from "./Section";
import { useUnsaved } from "./unsaved";
import useSave from "./useSave";

const NEW_CATEGORY = "__new__";

export default function AdminServiceForm() {
  const { id } = useParams();
  const { services } = useContent();
  const service = services.find((item) => item.id === id);
  if (id && !service) return <p className="wrap text-body py-12">Service not found. <Link to="/admin/services" className="font-bold underline">Back to all services</Link></p>;
  return <Form key={id || "new"} service={service} services={services} />;
}

function Form({ service, services }) {
  const navigate = useNavigate();
  const { save, busy, status } = useSave();
  const [dirty, setDirty] = useState(false);
  const leave = useUnsaved(dirty);
  const categories = [...new Set(services.map((item) => item.category).filter(Boolean))].sort();
  const [category, setCategory] = useState(service?.category || categories[0] || NEW_CATEGORY);
  const addingCategory = category === NEW_CATEGORY;
  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const ok = await save(() => service ? updateService(service.id, values) : createService(values));
    if (ok) {
      leave();
      navigate("/admin/services");
    }
  }
  return (
    <>
      <PageHeader title={service?.name || "New service"}>{service ? "Edit this service." : "It appears on the website as soon as you publish it."}</PageHeader>
      <form onSubmit={submit} onChange={() => setDirty(true)}>
        <Section title="Service details">
          <div className={narrow}>
            <Field label="Category" as="select" value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}<option value={NEW_CATEGORY}>+ Add new category…</option>
            </Field>
            {addingCategory ? <Field label="New category name" name="category" maxLength={100} required autoFocus /> : <input type="hidden" name="category" value={category} />}
            <Field label="Service name" name="name" defaultValue={service?.name} maxLength={160} required />
            <Field label="Description (optional)" as="textarea" name="description" defaultValue={service?.description} maxLength={2000} className="[&_textarea]:min-h-[130px]" />
          </div>
        </Section>
        <SaveBar sticky label={service ? "Save changes" : "Publish service"} busy={busy} status={status} dirty={dirty}>
          <Button to="/admin/services" variant="outline">Cancel</Button>
        </SaveBar>
      </form>
    </>
  );
}
