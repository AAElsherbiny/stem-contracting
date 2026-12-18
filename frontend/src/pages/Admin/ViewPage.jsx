import { Link } from "react-router-dom";

// Opens the public page beside the admin panel, to check a change.
export default function ViewPage({ to }) {
  return (
    <Link to={to} target="_blank" className="font-bold whitespace-nowrap text-gold-700 underline hover:text-ink">
      View page<span className="sr-only"> (opens in a new tab)</span>
    </Link>
  );
}
