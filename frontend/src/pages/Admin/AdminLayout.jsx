import { NavLink, Outlet } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import PageHeader from "../../components/ui/PageHeader";

const tabs = [
  { to: "/admin/home", label: "Home page" },
  { to: "/admin/projects", label: "Projects" },
];

export default function AdminLayout() {
  const { editable } = useContent();

  return (
    <>
      <PageHeader title="Admin">Changes are saved as files in the data folder. A login is still needed before this is used live.</PageHeader>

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
      </nav>

      <div className="wrap py-12">
        {editable ? <Outlet /> : <p className="text-body text-muted">Editing is available only when the site runs with <code>npm run dev</code> or <code>npm run preview</code>.</p>}
      </div>
    </>
  );
}
