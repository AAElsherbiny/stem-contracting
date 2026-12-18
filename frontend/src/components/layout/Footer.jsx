import { Link } from "react-router-dom";
import { navLinks } from "../../data/siteData";
import { useContent } from "../../content/ContentContext";
import Logo from "../ui/Logo";

const linkClass = "flex h-9 items-center text-[15px] leading-[26px] text-muted hover:text-ink hover:underline";
const headingClass = "mb-4 text-base leading-[22px] font-bold tracking-[-0.01em]";

export default function Footer() {
  const { site: apiSite } = useContent();
  const site = apiSite || {};
  const phones = [site.phone, site.mobile].filter(Boolean); // the Contact page lists them all
  return (
    <>
    <footer className="border-t border-line bg-cream-50">
      <div className="wrap pt-12 pb-8 lg:pt-[73px]">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-12">
          <div>
            <Logo />
            <address className="mt-[15px] text-[15px] leading-[26px] text-muted not-italic">
              <p>{site.address}</p>
              <p>
                {phones.map((phone, i) => (
                  <span key={phone}>{i > 0 && " · "}<a href={`tel:${phone.replace(/\s/g, "")}`} className="inline-block hover:text-ink hover:underline">{phone}</a></span>
                ))}
              </p>
              <a href={`mailto:${site.email}`} className="inline-block hover:text-ink hover:underline">{site.email}</a>
            </address>
          </div>

          <nav aria-label="Explore">
            <h2 className={headingClass}>Explore</h2>
            <ul>
              {navLinks.map((l) => (
                <li key={l.to}><Link to={l.to} className={linkClass}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Services">
            <h2 className={headingClass}>Services</h2>
            <ul>
              <li><Link to="/services?group=civil" className={linkClass}>Civil &amp; architectural</Link></li>
              <li><Link to="/services?group=electrical" className={linkClass}>Electrical</Link></li>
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
          <span className="opacity-85 max-sm:hidden">{site.address}</span>
          <span className="ml-auto">
            <a href={site.phone ? `tel:${site.phone.replace(/\s/g, "")}` : undefined} className="hover:text-gold-500">{site.phone}</a>
            {site.phone && site.email && " · "}
            <a href={`mailto:${site.email}`} className="hover:text-gold-500">{site.email}</a>
          </span>
        </div>
      </div>
    </>
  );
}
