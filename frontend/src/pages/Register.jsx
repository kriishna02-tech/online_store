import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-20">
      <h1 className="font-display text-2xl mb-2">Create account</h1>
      <p className="text-sm text-ink/50 mb-8">Sign up to place orders and track them.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs uppercase tracking-wider text-ink/50">Full name</label>
          <input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-ink/50">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-ink/50">Phone</label>
          <input
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-ink/50">Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
          />
        </div>
        {error && <p className="text-wine text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ink text-paper py-3 text-sm uppercase tracking-wider hover:bg-olive transition-colors disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="text-sm text-ink/50 mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-olive hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
