import { useContent } from "../../content/ContentContext";
import PageHeader from "../../components/ui/PageHeader";
import MessageForm from "../../components/ui/MessageForm";

const label = "text-[13px] leading-[23px] text-muted";
const value = "text-body";

// WhatsApp links need the country code. Egyptian mobiles are often written without it (010…).
const whatsappLink = (number) =>
  `https://wa.me/${number.replace(/\D/g, "").replace(/^00/, "").replace(/^0(?=1\d{9}$)/, "20")}`;

export default function ContactPage() {
  const { site: apiSite, copy = {} } = useContent();
  const site = apiSite || {};
  return (
    <>
      <PageHeader tabTitle="Contact" title={copy.contactTitle || "Let’s talk about your project"}>{copy.contactIntro || "Our team will get back to you."}</PageHeader>

      <section className="wrap grid gap-12 py-12 lg:grid-cols-2 lg:gap-[72px] lg:py-[103px]">
        <div>
          <h2 className="title-lg">{copy.contactInformation || "Contact information"}</h2>
          <dl className="mt-5 space-y-[22px]">
            {site.addresses?.length > 0 && <div><dt className={label}>{copy.address || "Address"}</dt><dd className={value}>{site.addresses.map((address) => <p key={address}>{address}</p>)}</dd></div>}
            {site.emails?.length > 0 && <div>
              <dt className={label}>{copy.email || "Email"}</dt>
              <dd className={`${value} font-bold text-gold-700`}>{site.emails.map((email) => <p key={email}><a href={`mailto:${email}`} className="inline-block hover:text-ink">{email}</a></p>)}</dd>
            </div>}
            {site.phones?.length > 0 && <div><dt className={label}>{copy.phone || "Phone"}</dt><dd className={value}>{site.phones.map((phone) => <p key={`${phone.label}-${phone.number}`}>{phone.label ? `${phone.label}: ` : ""}<a href={`tel:${phone.number.replace(/\s/g, "")}`} className="inline-block hover:text-gold-700">{phone.number}</a></p>)}</dd></div>}
            {site.whatsapp && <div><dt className={label}>{copy.whatsapp || "WhatsApp"}</dt><dd className={value}><a href={whatsappLink(site.whatsapp)} className="hover:text-gold-700">{site.whatsapp}</a></dd></div>}
          </dl>
        </div>

        <MessageForm title="Send us a message" />
      </section>
    </>
  );
}
