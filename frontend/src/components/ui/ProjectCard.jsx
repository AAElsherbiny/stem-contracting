import { memo } from "react";
import { Link } from "react-router-dom";
import Blueprint from "./Blueprint";

// memo: the home slider updates while it moves, and its cards should not be redrawn each time.
export default memo(function ProjectCard({ project: p, photoLoading, className = "" }) {
  const photo = p.photos?.[0];
  const to = `/projects/${encodeURIComponent(p.id)}`;
  return (
    <article className={`relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white ${className}`}>
      <div className="relative aspect-[3/2] shrink-0 overflow-hidden bg-cream-50">
        {/* The title below links to the same page, so keyboards and screen readers skip this one. */}
        {photo && <Link to={to} tabIndex={-1} aria-hidden="true" className="block h-full">
          <Blueprint photo={photo} loading={photoLoading} label={p.title} className="h-full w-full" />
        </Link>}
      </div>
      <div className="flex flex-1 flex-col px-6 pt-6 pb-[25px]">
        <p className="truncate text-[13px] leading-[23px] font-bold text-gold-700">{p.category}{p.place && ` · ${p.place}`}</p>
        <h3 className="title-sm mt-2 line-clamp-2"><Link to={to} className="hover:text-gold-700">{p.title}</Link></h3>
        <p className="mt-[7px] line-clamp-3 text-[15px] leading-[26px] text-muted">{p.text}</p>
        <Link to={to} className="text-body mt-auto pt-4 font-bold text-gold-700 hover:text-ink">
          View project details<span className="sr-only"> for {p.title}</span>
        </Link>
      </div>
    </article>
  );
});
