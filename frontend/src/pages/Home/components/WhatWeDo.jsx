import { Link } from "react-router-dom";
import { useContent } from "../../../content/ContentContext";
import SectionHead from "../../../components/ui/SectionHead";

export default function WhatWeDo() {
  const { services: apiServices, copy = {} } = useContent();
  const groups = [...(apiServices || []).reduce((result, service) => {
      const group = result.get(service.category) || { title: service.category, items: [] };
      group.items.push(service.name);
      result.set(service.category, group);
      return result;
    }, new Map()).values()];

  return (
    <section className="bg-cream-50">
      <div className="wrap section-y">
        <SectionHead title={copy.whatWeDoTitle || "What we do"}>
          <p className="text-body text-muted">{copy.whatWeDoIntro || "Two disciplines, one accountable team."}</p>
        </SectionHead>

        <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-[72px]">
          {!groups.length && <p className="text-body text-muted">No services are available yet.</p>}
          {groups.map((group) => (
            <div key={group.title}>
              <h3 className="title-sm">{group.title}</h3>
              <ul className="mt-4 border-t border-line">
                {group.items.map((item) => (
                  <li key={item} className="text-body border-b border-line py-4 font-bold">{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Link to="/services" className="text-body mt-8 inline-block font-bold text-gold-700 underline hover:text-ink">
          {copy.allServices || "See every service in detail"}
        </Link>
      </div>
    </section>
  );
}
