import { useState } from "react";
import { site } from "../../data/siteData";
import Field from "./Field";
import Button from "./Button";

// There is no mail server, so the message is handed to the visitor's own email app.
export default function MessageForm({ title, subject, messageLabel = "Message", className = "" }) {
  const [opened, setOpened] = useState(false);

  function onSubmit(e) {
    e.preventDefault();
    const { name, email, phone, message } = Object.fromEntries(new FormData(e.currentTarget));
    const body = [message, "", `Name: ${name}`, `Email: ${email}`, phone && `Phone: ${phone}`]
      .filter((line) => line !== "")
      .join("\r\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${subject} from ${name}`)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form onSubmit={onSubmit} className={`space-y-6 self-start rounded-2xl bg-white p-8 shadow-card ${className}`}>
      <h2 className="title-md">{title}</h2>
      <Field label="Name" name="name" autoComplete="name" required />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" />
      <Field label={messageLabel} as="textarea" name="message" className="[&_textarea]:min-h-[130px]" required />
      <Button type="submit" className="w-full">Open in email app</Button>
      <p role="status" className="text-[15px] leading-[26px] font-bold text-gold-700">
        {opened && `Press send in your email app to finish. If nothing opened, write to ${site.email} or call ${site.phone}.`}
      </p>
    </form>
  );
}
