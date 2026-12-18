import { Link } from "react-router-dom";
import { useContent } from "../../content/ContentContext";

export default function Logo() {
  const { logo, site: apiSite } = useContent();
  const company = apiSite || {};
  const name = company.name || "STEM Contracting";

  return (
    <Link to="/" className="flex items-center gap-3" aria-label={`${name}, home`}>
      {logo ? (
        // The logo file already contains the company name.
        <img src={logo} alt="" className="h-14 w-auto max-w-[180px] object-contain" />
      ) : (
        <span className="font-display text-lg font-bold">{name}</span>
      )}
    </Link>
  );
}
