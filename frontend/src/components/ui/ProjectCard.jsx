import { Link } from "react-router-dom";
import Blueprint from "./Blueprint";
import { categoryVariant } from "../../data/siteData";

export default function ProjectCard({ project: p, className = "" }) {
  const photo = p.photos?.[0];
  return (
    <article className={`relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white ${className}`}>
      <div className="relative aspect-[3/2] bg-cream-50">
        {photo && <Blueprint variant={categoryVariant[p.category] || "building"} photo={photo} label={p.title} className="h-full w-full" />}
      </div>
      <div className="flex flex-1 flex-col px-6 pt-6 pb-[25px]">
        <p className="text-[13px] leading-[23px] font-bold text-gold-700">{p.category}{p.place && ` · ${p.place}`}</p>
        <h3 className="title-sm mt-2">{p.title}</h3>
        <p className="mt-[7px] text-[15px] leading-[26px] text-muted">{p.text}</p>
        <Link to={`/projects/${encodeURIComponent(p.id)}`} className="text-body mt-auto pt-4 font-bold text-gold-700 hover:text-ink">
          View project details<span className="sr-only"> for {p.title}</span>
        </Link>
      </div>
    </article>
  );
}
