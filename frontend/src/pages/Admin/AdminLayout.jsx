import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { clearAdminToken } from "../../api/adminSession";

const tabs = [
  { to: "/admin/home", label: "Home page" },
  { to: "/admin/services", label: "Services" },
  { to: "/admin/projects", label: "Projects" },
  { to: "/admin/about", label: "About" },
  { to: "/admin/contact", label: "Contact" },
  { to: "/admin/profile", label: "STEM Profile" },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const { editable } = useContent();

  function signOut() {
    clearAdminToken();
    navigate("/admin/login", { replace: true });
  }

  return (
    <>
      <PageHeader title="Admin">Edit site content stored by the backend.</PageHeader>

      <nav aria-label="Admin sections" className="border-b border-line">
        <div className="wrap flex gap-2">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              className={({ isActive }) =>
                `flex h-14 items-center border-b-[3px] px-4 text-[15px] font-bold ${isActive ? "border-gold-500 text-ink" : "border-transparent text-muted hover:text-ink"}`
              }
            >
              {t.label}
            </NavLink>
          ))}
        </div>
        <div className="wrap flex justify-end pb-3"><Button variant="outline" size="sm" onClick={signOut}>Sign out</Button></div>
      </nav>

      <div className="wrap py-12">
        {editable ? <Outlet /> : <p role="alert" className="text-body text-muted">Content editing needs MongoDB and an initial content import. Set <code>MONGODB_URI</code>, run <code>make import-content</code> once from the project root, then sign in again.</p>}
      </div>
    </>
  );
}
