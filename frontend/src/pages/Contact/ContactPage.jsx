import { useContent } from "../../content/ContentContext";
import PageHeader from "../../components/ui/PageHeader";
import MessageForm from "../../components/ui/MessageForm";

const label = "text-[13px] leading-[23px] text-muted";
const value = "text-body";

export default function ContactPage() {
  const { site: apiSite } = useContent();
  const site = apiSite || {};
  return (
    <>
      <PageHeader title="Let’s talk about your project">Our team will get back to you.</PageHeader>

      <section className="wrap grid gap-12 py-12 lg:grid-cols-2 lg:gap-[72px] lg:py-[103px]">
        <div>
          <h2 className="title-lg">Contact information</h2>
          <dl className="mt-5 space-y-[22px]">
            <div><dt className={label}>Address</dt><dd className={value}>{site.address}</dd></div>
            <div>
              <dt className={label}>Email</dt>
              <dd className={`${value} font-bold text-gold-700`}><a href={`mailto:${site.email}`} className="hover:text-ink">{site.email}</a></dd>
            </div>
            <div><dt className={label}>Phone</dt><dd className={value}>{site.phone} · {site.mobile}</dd></div>
            <div><dt className={label}>WhatsApp</dt><dd className={value}>{site.whatsapp}</dd></div>
          </dl>
        </div>

        <MessageForm title="Send us a message" subject="Website message" />
      </section>
    </>
  );
}
