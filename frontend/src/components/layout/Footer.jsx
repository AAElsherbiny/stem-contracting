import { Link } from "react-router-dom";
import { navLinks } from "../../data/siteData";
import { useContent } from "../../content/ContentContext";
import Logo from "../ui/Logo";

const linkClass = "flex h-9 items-center text-[15px] leading-[26px] text-muted hover:text-ink hover:underline";
const headingClass = "mb-4 text-base leading-[22px] font-bold tracking-[-0.01em]";

export default function Footer() {
  const { site: apiSite, copy = {} } = useContent();
  const site = apiSite || {};
  return (
    <>
    <footer className="border-t border-line bg-cream-50">
      <div className="wrap pt-12 pb-8 lg:pt-[73px]">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-12">
          <div>
            <Logo />
            <address className="mt-[15px] text-[15px] leading-[26px] text-muted not-italic">
              {site.addresses?.map((address) => <p key={address}>{address}</p>)}
              {site.phones?.map((phone) => <p key={`${phone.label}-${phone.number}`}>{phone.label ? `${phone.label}: ` : ""}<a href={`tel:${phone.number.replace(/\s/g, "")}`} className="hover:text-ink hover:underline">{phone.number}</a></p>)}
              {site.emails?.map((email) => <p key={email}><a href={`mailto:${email}`} className="hover:text-ink hover:underline">{email}</a></p>)}
              {site.whatsapp && <p>WhatsApp: <a href={`https://wa.me/${site.whatsapp.replace(/\D/g, "")}`} className="hover:text-ink hover:underline">{site.whatsapp}</a></p>}
              {site.website && <p><a href={site.website.startsWith("http") ? site.website : `https://${site.website}`} className="hover:text-ink hover:underline">{site.website}</a></p>}
            </address>
          </div>

          <nav aria-label="Explore">
            <h2 className={headingClass}>{copy.footerExplore || "Explore"}</h2>
            <ul>
              {navLinks.map((l) => (
                <li key={l.to}><Link to={l.to} className={linkClass}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Services">
            <h2 className={headingClass}>{copy.footerServices || "Services"}</h2>
            <ul>
              <li><Link to="/services?group=civil" className={linkClass}>{copy.footerCivil || "Civil & architectural"}</Link></li>
              <li><Link to="/services?group=electrical" className={linkClass}>{copy.footerElectrical || "Electrical"}</Link></li>
              <li><Link to="/quote" className={linkClass}>{copy.requestQuote || "Request a quote"}</Link></li>
            </ul>
          </nav>
        </div>

        <p className="mt-12 border-t border-line pt-6 text-[13px] leading-[22px] text-muted">
          © {new Date().getFullYear()} {site.name}. {site.tagline}.
        </p>
      </div>
    </footer>
      {/* Contact bar closing the page */}
      <div className="bg-ink text-[13px] leading-[22px] text-white">
        <div className="wrap flex h-[34px] items-center justify-between gap-4">
          <span className="opacity-85 max-sm:hidden">{site.addresses?.join(" · ")}</span>
          <span className="ml-auto flex flex-wrap justify-end gap-x-2">
            {site.phones?.map((phone, index) => <a key={`${phone.label}-${phone.number}`} href={`tel:${phone.number.replace(/\s/g, "")}`} className="hover:text-gold-500">{phone.number}{index < site.phones.length - 1 || site.emails?.length ? " ·" : ""}</a>)}
            {site.emails?.map((email, index) => <a key={email} href={`mailto:${email}`} className="hover:text-gold-500">{email}{index < site.emails.length - 1 ? " ·" : ""}</a>)}
          </span>
        </div>
      </div>
    </>
  );
}
