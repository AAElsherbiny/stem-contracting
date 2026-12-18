import { useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import { linkClass } from "../../components/layout/Navbar";
import Button from "../../components/ui/Button";
import { clearAdminToken } from "../../api/adminSession";
import SignInAgain from "./SignInAgain";
import { UnsavedProvider } from "./unsaved";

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

  // Signs out only once the panel has been left, so the unsaved changes question can still cancel it.
  const signOut = () => navigate("/admin/login", { replace: true });
  useEffect(() => () => { if (window.location.pathname === "/admin/login") clearAdminToken(); }, []);

  return (
    <UnsavedProvider>
      <nav aria-label="Admin sections" className="border-b border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-2 py-3 md:px-8">
          <div className="flex flex-wrap">
            {tabs.map((t) => <NavLink key={t.to} to={t.to} className={linkClass}>{t.label}</NavLink>)}
          </div>
          <Button variant="outline" size="sm" className="max-md:ml-4 md:mr-4" onClick={signOut}>Sign out</Button>
        </div>
      </nav>

      {editable ? <Outlet /> : <p role="alert" className="wrap text-body py-12 text-muted">Editing is not available right now because the website cannot reach its database. Wait a minute and reload the page. If this continues, contact your developer.</p>}
      <SignInAgain />
    </UnsavedProvider>
  );
}
