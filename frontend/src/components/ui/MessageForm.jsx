import { useEffect, useState } from "react";
import { listServices, submitInquiry } from "../../api/inquiries";
import Field from "./Field";
import Button from "./Button";
import { useContent } from "../../content/ContentContext";

// The form owns input and feedback; API transport lives in src/api.
export default function MessageForm({ title, subject, messageLabel = "Message", className = "" }) {
  const { copy = {} } = useContent();
  const [services, setServices] = useState([]);
  const [serviceError, setServiceError] = useState("");
  const [status, setStatus] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    listServices().then((items) => { if (active) setServices(items); })
      .catch(() => { if (active) setServiceError("Services could not be loaded. Please reload and try again."); });
    return () => { active = false; };
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    setStatus("");
    setFieldErrors({});
    try {
      await submitInquiry({ ...values, website: "" });
      setStatus(copy.formSuccess || "Your request was sent. Our team will contact you soon.");
      form.reset();
    } catch (error) {
      setFieldErrors(error.fields || {});
      setStatus(error.message || "Your request could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className={`space-y-6 self-start rounded-2xl bg-white p-8 shadow-card ${className}`}>
      <h2 className="title-md">{title}</h2>
      <Field label={copy.formName || "Name"} name="name" autoComplete="name" required />
      <Field label={copy.formEmail || "Email"} name="email" type="email" autoComplete="email" required />
      <Field label={copy.formPhone || "Phone"} name="phone" type="tel" autoComplete="tel" required />
      <Field label={copy.formService || "Service"} name="serviceType" as="select" required disabled={!services.length || busy}>
        <option value="">{serviceError ? (copy.servicesUnavailable || "Services unavailable") : (copy.chooseService || "Choose a service")}</option>
        {services.map((service) => <option key={service.id} value={service.name}>{service.name}</option>)}
      </Field>
      <Field label={copy.formMessage || messageLabel} as="textarea" name="message" className="[&_textarea]:min-h-[130px]" required />
      <input type="text" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" className="absolute -left-[10000px]" />
      <Button type="submit" disabled={busy || !services.length} className="w-full">{busy ? (copy.formSending || "Sending…") : (copy.formSubmit || "Send request")}</Button>
      {Object.entries(fieldErrors).map(([field, message]) => <p key={field} role="alert" className="text-sm text-red-700">{message}</p>)}
      {serviceError && <p role="alert" className="text-sm text-red-700">{serviceError}</p>}
      <p role="status" aria-live="polite" className="text-[15px] leading-[26px] font-bold text-gold-700">{status}</p>
    </form>
  );
}
