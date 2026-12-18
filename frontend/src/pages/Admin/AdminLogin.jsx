import { Link, useLocation, useNavigate } from "react-router-dom";
import { useContent } from "../../content/ContentContext";
import useTitle from "../../components/useTitle";
import SignInForm from "./SignInForm";

export default function AdminLogin() {
  useTitle("Admin sign in");
  const navigate = useNavigate();
  const location = useLocation();
  const { refresh } = useContent();

  async function enter() {
    await refresh().catch(() => {}); // editing is only enabled in content loaded after sign-in
    navigate(location.state?.from || "/admin/home", { replace: true });
  }

  return (
    <section className="wrap py-16">
      <div className="mx-auto max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-card">
        <h1 className="title-lg">Admin sign in</h1>
        <SignInForm onDone={enter} />
        <Link to="/" className="block text-center text-sm text-gold-700 underline">Return to the website</Link>
      </div>
    </section>
  );
}
