import { Link } from "react-router-dom";
import { useContent } from "../../content/ContentContext";

// Opens the PDF in data/stem_profile/ in a new tab.
export default function ProfileLink(props) {
  const { profile } = useContent();
  if (!profile) return <Link to="/profile" {...props}>STEM Profile</Link>;
  return (
    <a href={profile} target="_blank" rel="noreferrer" {...props}>
      STEM Profile<span className="sr-only"> (PDF, opens in a new tab)</span>
    </a>
  );
}
