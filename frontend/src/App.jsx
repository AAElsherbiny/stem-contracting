import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import HomePage from "./pages/Home/HomePage";
import ServicesPage from "./pages/Services/ServicesPage";
import ProjectsPage from "./pages/Projects/ProjectsPage";
import ProjectDetailPage from "./pages/ProjectDetail/ProjectDetailPage";
import ContactPage from "./pages/Contact/ContactPage";
import QuotePage from "./pages/Quote/QuotePage";
import AdminLayout from "./pages/Admin/AdminLayout";
import AdminHome from "./pages/Admin/AdminHome";
import AdminAbout from "./pages/Admin/AdminAbout";
import AdminContact from "./pages/Admin/AdminContact";
import AdminProjects from "./pages/Admin/AdminProjects";
import AdminServices from "./pages/Admin/AdminServices";
import AdminServiceForm from "./pages/Admin/AdminServiceForm";
import AdminProfile from "./pages/Admin/AdminProfile";
import AdminProjectForm from "./pages/Admin/AdminProjectForm";
import AdminLogin from "./pages/Admin/AdminLogin";
import AdminGuard from "./pages/Admin/AdminGuard";
import AboutPage from "./pages/About/AboutPage";
import PlaceholderPage from "./pages/PlaceholderPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/profile" element={<PlaceholderPage title="STEM Profile" />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<AdminGuard />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<AdminHome />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="about" element={<AdminAbout />} />
            <Route path="contact" element={<AdminContact />} />
            <Route path="projects/new" element={<AdminProjectForm key="new" />} />
            <Route path="projects/:id" element={<AdminProjectForm />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="services/new" element={<AdminServiceForm key="new" />} />
            <Route path="services/:id" element={<AdminServiceForm />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>
        </Route>
        <Route path="/quote" element={<QuotePage />} />
        <Route path="*" element={<PlaceholderPage title="Page not found" notFound />} />
      </Route>
    </Routes>
  );
}
