import { Navigate, Outlet, useLocation } from "react-router-dom";
import { hasAdminSession } from "../../api/adminSession";

export default function AdminGuard() {
  const location = useLocation();
  return hasAdminSession() ? <Outlet /> : <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
}
