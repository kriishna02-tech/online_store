import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";

export default function Account() {
  const { user, token, setUser } = useAuth();

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <h1 className="font-display text-2xl mb-8">My account</h1>
      <ProfileForm user={user} token={token} />
      <div className="border-t border-ink/10 mt-10 pt-8">
        <PasswordForm token={token} />
      </div>
    </div>
  );
}

function ProfileForm({ user, token }) {
  const { refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setStatus("");
    try {
      await api.updateProfile({ name, phone, address }, token);
      await refreshUser();
      setStatus("Profile updated.");
    } catch (err) {
      setStatus(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-ink/60">Profile details</h2>
      <div>
        <label className="text-xs uppercase tracking-wider text-ink/50">Full name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
        />
      </div>
      <div>
        <label className="text-xs uppercase tracking-wider text-ink/50">Email</label>
        <input
          value={user?.email || ""}
          disabled
          className="w-full border border-ink/20 px-3 py-2 mt-1 bg-stone/20 text-ink/50"
        />
      </div>
      <div>
        <label className="text-xs uppercase tracking-wider text-ink/50">Phone</label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
        />
      </div>
      <div>
        <label className="text-xs uppercase tracking-wider text-ink/50">Default delivery address</label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          rows={3}
          className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
        />
      </div>
      {status && <p className="text-sm text-olive">{status}</p>}
      <button
        type="submit"
        disabled={saving}
        className="bg-ink text-paper px-6 py-2 text-sm uppercase tracking-wider hover:bg-olive transition-colors disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

function PasswordForm({ token }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setStatus("");
    try {
      await api.changePassword({ currentPassword, newPassword }, token);
      setStatus("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-ink/60">Change password</h2>
      <div>
        <label className="text-xs uppercase tracking-wider text-ink/50">Current password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
        />
      </div>
      <div>
        <label className="text-xs uppercase tracking-wider text-ink/50">New password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full border border-ink/20 px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-olive/30"
        />
      </div>
      {error && <p className="text-sm text-wine">{error}</p>}
      {status && <p className="text-sm text-olive">{status}</p>}
      <button
        type="submit"
        disabled={saving}
        className="border border-ink text-ink px-6 py-2 text-sm uppercase tracking-wider hover:bg-ink hover:text-paper transition-colors disabled:opacity-50"
      >
        {saving ? "Updating..." : "Update password"}
      </button>
    </form>
  );
}
