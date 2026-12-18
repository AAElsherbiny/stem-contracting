import { useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import PageHeader from "../../components/ui/PageHeader";
import Blueprint from "../../components/ui/Blueprint";
import Button from "../../components/ui/Button";
import CtaBanner from "../../components/ui/CtaBanner";

export default function ServicesPage() {
  // Remounts on every visit, so a link to a group applies even when already on this page.
  return <Services key={useLocation().key} />;
}

function Services() {
  const { services: apiServices, serviceCategoryPhotos = {}, copy = {} } = useContent();
  const groups = useMemo(() => {
    const grouped = new Map();
    for (const service of apiServices) {
      if (!grouped.has(service.category)) {
        const id = service.category.toLowerCase().includes("electrical") ? "electrical" : "civil";
        grouped.set(service.category, { id, title: service.category, variant: id === "electrical" ? "pylon" : "building", items: [] });
      }
      grouped.get(service.category).items.push(service.name);
    }
    return [...grouped.values()];
  }, [apiServices]);
  const [params] = useSearchParams();
  const [sel, setSel] = useState(() => {
    const group = groups.find((g) => g.id === params.get("group")) ?? groups[0];
    return { group, item: group?.items[0] };
  });

  const details = useRef(null);
  function choose(group, item) {
    setSel({ group, item });
    // On phones the details are below the list, so bring them into view.
    if (details.current.getBoundingClientRect().top > window.innerHeight / 2) details.current.scrollIntoView();
  }

  // Keep selection valid if the API catalog changes after the page mounts.
  const selected = groups.find((group) => group.title === sel.group?.title) ?? groups[0];
  const selectedItem = selected?.items.includes(sel.item) ? sel.item : selected?.items[0];
  const categoryPhotos = serviceCategoryPhotos[selected?.title] || [];

  return (
    <>
      <PageHeader title={copy.servicesTitle || "Our services"}>{copy.servicesIntro || "Select a service to see what it covers."}</PageHeader>

      <section className="wrap grid gap-10 py-12 lg:grid-cols-[480fr_672fr] lg:gap-12 lg:py-[104px]">
        <div className="space-y-6">
          {!groups.length && <p className="text-body text-muted">No services are available yet.</p>}
          {groups.map((group) => (
            <div key={group.title}>
              <h2 className="mb-2 text-[13px] leading-[18px] font-bold tracking-[0.02em] text-muted">{group.title}</h2>
              <ul>
                {group.items.map((item) => {
                  const active = selected === group && selectedItem === item;
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => choose(group, item)}
                        className={`flex h-[52px] w-full items-center border-l-[2.4px] px-6 text-left text-base leading-[22px] transition-colors ${
                          active
                            ? "border-gold-500 bg-cream-100 font-bold text-ink"
                            : "border-line font-medium text-muted hover:bg-cream-50 hover:text-ink"
                        }`}
                      >
                        {item}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {selected && <article ref={details} aria-live="polite" className="scroll-mt-[92px] self-start overflow-hidden rounded-2xl bg-white shadow-card">
          {categoryPhotos.length ? <div className={`grid aspect-[672/378] w-full ${categoryPhotos.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
            {categoryPhotos.map((photo, index) => <img key={photo} src={photo} alt={`${selected.title} service ${index + 1}`} className="h-full min-h-0 w-full object-cover" />)}
          </div> : <Blueprint variant={selected.variant} label={selected.title} className="aspect-[672/378] w-full" />}
          <div className="p-8">
            <p className="text-[13px] leading-[23px] font-bold text-gold-700">{selected?.title}</p>
            <h2 className="title-lg mt-1">{selectedItem}</h2>
            {apiServices?.find((service) => service.name === selectedItem)?.description && <p className="text-body mt-4 text-muted">{apiServices.find((service) => service.name === selectedItem).description}</p>}
            <Button to={`/contact?service=${encodeURIComponent(selectedItem)}`} className="mt-6">{copy.contactUs || "Contact us"}</Button>
          </div>
        </article>}
      </section>

      <CtaBanner />
    </>
  );
}
