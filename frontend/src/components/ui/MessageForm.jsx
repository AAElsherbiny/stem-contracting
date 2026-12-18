import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { submitInquiry } from "../../api/inquiries";
import Field from "./Field";
import Button from "./Button";
import { useContent } from "../../content/ContentContext";

// The form owns input and feedback; API transport lives in src/api.
export default function MessageForm({ title }) {
  const { services, site, copy = {} } = useContent();
  const [params] = useSearchParams();
  const asked = services.some((service) => service.name === params.get("service")) ? params.get("service") : "";
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const form = useRef(null);
  const result = useRef(null);

  // Take the sender to the first problem, or to the confirmation that replaces the form.
  useEffect(() => { form.current?.querySelector("[aria-invalid]")?.focus(); }, [errors]);
  useEffect(() => { if (sent) result.current.focus(); }, [sent]);

  async function onSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setFailure("");
    setErrors({});
    try {
      await submitInquiry({ ...values, website: "" });
      setSent(true);
    } catch (error) {
      const fields = error.fields || {};
      setErrors(fields);
      setFailure(Object.keys(fields).length ? "Not sent yet. Please correct the fields marked in red." : error.message || "Your request could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const card = "self-start rounded-2xl bg-white p-8 shadow-card";

  if (sent) {
    return (
      <div ref={result} tabIndex={-1} role="status" className={`${card} outline-none`}>
        <h2 className="title-md">Thank you</h2>
        <p className="text-body mt-4 mb-6 text-muted">{copy.formSuccess || "Your request was sent. Our team will contact you soon."}</p>
        <Button variant="outline" onClick={() => setSent(false)}>Send another message</Button>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={onSubmit} className={`${card} space-y-6`}>
      <div>
        <h2 className="title-md">{title}</h2>
        <p className="mt-2 text-[15px] leading-[26px] text-muted">Please fill in every field.</p>
      </div>
      <Field label={copy.formName || "Name"} name="name" autoComplete="name" required minLength={2} error={errors.name} />
      <Field label={copy.formEmail || "Email"} name="email" type="email" autoComplete="email" required error={errors.email} />
      <Field label={copy.formPhone || "Phone"} name="phone" type="tel" autoComplete="tel" required error={errors.phone} />
      <Field label={copy.formService || "Service"} name="serviceType" as="select" required defaultValue={asked} error={errors.serviceType}>
        <option value="">{copy.chooseService || "Choose a service"}</option>
        {services.map((service) => <option key={service.id} value={service.name}>{service.name}</option>)}
      </Field>
      <Field label={copy.formMessage || "Message"} as="textarea" name="message" className="[&_textarea]:min-h-[130px]" required minLength={10} error={errors.message} />
      <input type="text" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" className="absolute -left-[10000px]" />
      <Button type="submit" disabled={busy} className="w-full">{busy ? (copy.formSending || "Sending…") : (copy.formSubmit || "Send request")}</Button>
      {failure && (
        <div role="alert" className="text-[15px] leading-[26px]">
          <p className="font-bold text-red-700">{failure}</p>
          {!Object.keys(errors).length && site.email && (
            <p className="mt-1 text-muted">What you typed is still here. You can also email <a href={`mailto:${site.email}`} className="font-bold text-gold-700 underline">{site.email}</a>{site.phone && <> or call <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="font-bold text-gold-700 underline">{site.phone}</a></>}.</p>
          )}
        </div>
      )}
    </form>
  );
}
