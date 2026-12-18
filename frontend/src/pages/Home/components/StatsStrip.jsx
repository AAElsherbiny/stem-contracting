import { useContent } from "../../../content/ContentContext";

export default function StatsStrip() {
  const { stats } = useContent();
  if (!stats.visible || !stats.items.length) return null;

  return (
    <section aria-label="Company statistics" className="bg-cream-100">
      <dl className="mx-auto grid max-w-[1296px] grid-cols-[repeat(auto-fit,minmax(150px,1fr))] px-6 py-8">
        {stats.items.map((s, i) => (
          <div key={i} className={`flex flex-col-reverse justify-end px-6 py-8 max-md:py-5 ${i ? "md:border-l md:border-line" : ""}`}>
            <dt className="mt-0.5 text-[15px] leading-[26px] text-muted">{s.label}</dt>
            <dd className="font-display text-[40px] leading-10 font-semibold text-gold-700">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
