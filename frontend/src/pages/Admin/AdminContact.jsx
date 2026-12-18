import { useState } from "react";
import { useContent } from "../../content/ContentContext";
import { saveSite } from "../../content/api";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import PageHeader from "../../components/ui/PageHeader";
import Section, { SaveBar, narrow } from "./Section";
import useSave from "./useSave";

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

  // Same order as the Contact page.
  return (
    <>
      <PageHeader title="Contact">All of these are shown on the Contact page. The bottom of every page shows the offices, the first two phone numbers and the first email.</PageHeader>
      <form onSubmit={submit}>
        <Section title="Address">
          <div className={narrow}>
            {offices.map((office, i) => (
              <div key={office.key} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <Field label={`City or office ${i + 1}`} value={office.city || ""} onChange={(event) => setOffices(offices.map((item) => item.key === office.key ? { ...item, city: event.target.value } : item))} />
                <Field label="Country" value={office.country || ""} onChange={(event) => setOffices(offices.map((item) => item.key === office.key ? { ...item, country: event.target.value } : item))} />
                <Button variant="outline" size="sm" className="justify-self-start" aria-label={`Remove office ${i + 1}`} onClick={() => setOffices(offices.filter((item) => item.key !== office.key))}>Remove</Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setOffices([...offices, { key: Date.now(), city: "", country: "" }])}>+ Add office</Button>
          </div>
        </Section>

        <Section title="Email">
          <div className={narrow}>
            {emails.map((item, i) => (
              <div key={item.key} className="grid items-end gap-3 sm:grid-cols-[1fr_auto]">
                <Field label={`Email ${i + 1}`} type="email" value={item.email} onChange={(event) => setEmails(emails.map((email) => email.key === item.key ? { ...email, email: event.target.value } : email))} />
                <Button variant="outline" size="sm" className="justify-self-start" aria-label={`Remove email ${i + 1}`} onClick={() => setEmails(emails.filter((email) => email.key !== item.key))}>Remove</Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setEmails([...emails, { key: Date.now(), email: "" }])}>+ Add email</Button>
          </div>
        </Section>

        <Section title="Phone">
          <div className={narrow}>
            {phones.map((phone, i) => (
              <div key={phone.key} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <Field label={`Label ${i + 1}`} value={phone.label || ""} onChange={(event) => setPhones(phones.map((item) => item.key === phone.key ? { ...item, label: event.target.value } : item))} placeholder="Egypt" />
                <Field label="Phone number" type="tel" value={phone.number || ""} onChange={(event) => setPhones(phones.map((item) => item.key === phone.key ? { ...item, number: event.target.value } : item))} />
                <Button variant="outline" size="sm" className="justify-self-start" aria-label={`Remove phone ${i + 1}`} onClick={() => setPhones(phones.filter((item) => item.key !== phone.key))}>Remove</Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setPhones([...phones, { key: Date.now(), label: "", number: "" }])}>+ Add phone</Button>
          </div>
        </Section>

        <Section title="WhatsApp">
          <div className={narrow}>
            <Field label="WhatsApp number (optional)" type="tel" value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} />
          </div>
        </Section>
        <SaveBar sticky label="Save contact information" busy={busy} status={status} />
      </form>
    </>
  );
}
