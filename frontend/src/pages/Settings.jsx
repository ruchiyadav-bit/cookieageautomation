import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";

export default function Settings() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    confirm: "",
  });
  const [msg, setMsg]       = useState("");
  const [error, setError]   = useState("");
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(""); setError("");

    if (form.password && form.password.length < 8) {
      return setError("Password must be at least 8 characters.");
    }
    if (form.password && form.password !== form.confirm) {
      return setError("Passwords do not match.");
    }

    // Only send fields the user actually filled / changed.
    const payload = {};
    if (form.name.trim() && form.name !== user?.name) payload.name = form.name.trim();
    if (form.email.trim() && form.email.toLowerCase() !== user?.email) payload.email = form.email.trim();
    if (form.password) payload.password = form.password;

    if (Object.keys(payload).length === 0) {
      return setError("Nothing to update — change your email or password first.");
    }

    setSaving(true);
    try {
      const { data } = await api.put("/api/users/me", payload);
      if (data.user) setUser(prev => ({ ...prev, ...data.user }));
      setForm(f => ({ ...f, password: "", confirm: "" }));
      setMsg("Your login details have been updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          <i className="fa-solid fa-gear mr-2 text-primary-500" />Account Settings
        </h1>
        <p className="text-slate-500 text-sm mt-1">Change the email and password you sign in with.</p>
      </div>

      {msg && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg p-3 mb-5 flex items-start justify-between gap-3">
          <span><i className="fa-solid fa-circle-check mr-1" />{msg}</span>
          <button type="button" onClick={() => setMsg("")} className="text-green-500 hover:text-green-700 leading-none text-lg font-bold shrink-0">×</button>
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3 mb-5 flex items-start justify-between gap-3">
          <span><i className="fa-solid fa-circle-exclamation mr-1" />{error}</span>
          <button type="button" onClick={() => setError("")} className="text-red-400 hover:text-red-600 leading-none text-lg font-bold shrink-0">×</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            <i className="fa-solid fa-user mr-2 text-slate-400" />Profile
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
              <input className="input" value={form.name} onChange={e => set("name", e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email (login)</label>
              <input type="email" className="input" value={form.email} onChange={e => set("email", e.target.value)} />
              <p className="text-xs text-slate-400 mt-1">This is the email you use to sign in.</p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            <i className="fa-solid fa-lock mr-2 text-slate-400" />Change password
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">New password</label>
              <input type="password" className="input" placeholder="Leave blank to keep current"
                value={form.password} onChange={e => set("password", e.target.value)} />
              <p className="text-xs text-slate-400 mt-1">Minimum 8 characters.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Confirm new password</label>
              <input type="password" className="input" placeholder="Re-enter new password"
                value={form.confirm} onChange={e => set("confirm", e.target.value)} />
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-6">
          <button type="submit" disabled={saving}
            className="btn-primary flex items-center justify-center gap-2 disabled:opacity-60">
            {saving && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
