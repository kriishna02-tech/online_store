import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === "admin" ? "/admin" : next);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-20">
      <h1 className="font-display text-2xl mb-2">Log in</h1>
      <p className="text-sm text-ink/50 mb-8">Welcome back. Enter your details below.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs uppercase tracking-wider text-ink/50">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-ink/50">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
          />
        </div>
        {error && <p className="text-wine text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ink text-paper py-3 text-sm uppercase tracking-wider hover:bg-olive transition-colors disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="text-sm text-ink/50 mt-6">
        Don't have an account?{" "}
        <Link to="/register" className="text-olive hover:underline">
          Sign up
        </Link>
      </p>
      <p className="text-xs text-ink/30 mt-4">
        Admin demo login: admin@store.local / Admin@123
      </p>
    </div>
  );
}
