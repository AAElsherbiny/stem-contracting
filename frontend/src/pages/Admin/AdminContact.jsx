import { useState } from "react";
import { useContent } from "../../content/ContentContext";
import { saveSite } from "../../content/api";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Status from "./Status";
import useSave from "./useSave";

const card = "rounded-2xl bg-white p-6 shadow-card md:p-8";

export default function AdminContact() {
  const { company, copy, steps } = useContent();
  const contact = company.contact || {};
  const [offices, setOffices] = useState(() => (contact.offices || []).map((item, id) => ({ ...item, key: id })));
  const [phones, setPhones] = useState(() => (contact.phones || []).map((item, id) => ({ ...item, key: id })));
  const [emails, setEmails] = useState(() => (contact.emails || []).map((email, id) => ({ key: id, email })));
  const [whatsapp, setWhatsapp] = useState(contact.whatsapp || "");
  const { save, busy, status } = useSave();

  function submit(event) {
    event.preventDefault();
    const nextContact = {
      ...contact,
      offices: offices.map(({ key, ...office }) => ({ city: office.city.trim(), country: office.country.trim() })).filter((office) => office.city || office.country),
      phones: phones.map(({ key, ...phone }) => ({ label: phone.label.trim(), number: phone.number.trim() })).filter((phone) => phone.number),
      emails: emails.map((item) => item.email.trim()).filter(Boolean),
      whatsapp: whatsapp.trim(),
    };
    const nextCompany = { ...company, contact: nextContact };
    save(() => saveSite({ company: nextCompany, copy, steps }), "Contact information saved across the site.");
  }

  return <form className={`${card} space-y-8`} onSubmit={submit}>
    <div><h2 className="title-md">Contact information</h2><p className="text-body mt-2 text-muted">Add or edit contact details here. The Contact page and site footer use these shared details.</p></div>

    <section className="space-y-4">
      <h3 className="text-body font-bold">Office addresses</h3>
      {offices.map((office, index) => <div key={office.key} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
        <Field label={`City or office ${index + 1}`} value={office.city || ""} onChange={(event) => setOffices(offices.map((item) => item.key === office.key ? { ...item, city: event.target.value } : item))} />
        <Field label="Country" value={office.country || ""} onChange={(event) => setOffices(offices.map((item) => item.key === office.key ? { ...item, country: event.target.value } : item))} />
        <Button type="button" variant="outline" size="sm" onClick={() => setOffices(offices.filter((item) => item.key !== office.key))}>Remove</Button>
      </div>)}
      <Button type="button" variant="outline" onClick={() => setOffices([...offices, { key: Date.now(), city: "", country: "" }])}>+ Add office</Button>
    </section>

    <section className="space-y-4 border-t border-line pt-6">
      <h3 className="text-body font-bold">Phone numbers</h3>
      {phones.map((phone, index) => <div key={phone.key} className="grid items-end gap-3 md:grid-cols-[1fr_2fr_auto]">
        <Field label={`Label ${index + 1}`} value={phone.label || ""} onChange={(event) => setPhones(phones.map((item) => item.key === phone.key ? { ...item, label: event.target.value } : item))} placeholder="Egypt" />
        <Field label="Phone number" type="tel" value={phone.number || ""} onChange={(event) => setPhones(phones.map((item) => item.key === phone.key ? { ...item, number: event.target.value } : item))} />
        <Button type="button" variant="outline" size="sm" onClick={() => setPhones(phones.filter((item) => item.key !== phone.key))}>Remove</Button>
      </div>)}
      <Button type="button" variant="outline" onClick={() => setPhones([...phones, { key: Date.now(), label: "", number: "" }])}>+ Add phone</Button>
      <Field label="WhatsApp number (optional)" type="tel" value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} />
    </section>

    <section className="space-y-4 border-t border-line pt-6">
      <h3 className="text-body font-bold">Email addresses</h3>
      {emails.map((item, index) => <div key={item.key} className="flex flex-wrap items-end gap-3"><Field className="min-w-64 flex-1" label={`Email ${index + 1}`} type="email" value={item.email} onChange={(event) => setEmails(emails.map((email) => email.key === item.key ? { ...email, email: event.target.value } : email))} /><Button type="button" variant="outline" size="sm" onClick={() => setEmails(emails.filter((email) => email.key !== item.key))}>Remove</Button></div>)}
      <Button type="button" variant="outline" onClick={() => setEmails([...emails, { key: Date.now(), email: "" }])}>+ Add email</Button>
    </section>

    <div className="flex items-center gap-4"><Button type="submit" disabled={busy}>Save contact information</Button><Status busy={busy} status={status} /></div>
  </form>;
}
