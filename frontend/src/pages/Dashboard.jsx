import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import { downloadAsZip } from "../utils/zipHelper";

const TYPE_META = {
  cookie:            { label: "Cookie Banner", icon: "fa-solid fa-cookie-bite",   color: "bg-amber-50 text-amber-700" },
  "age-verification":{ label: "Age Gate",      icon: "fa-solid fa-shield-halved", color: "bg-violet-50 text-violet-700" },
};

const MODULES = [
  { to: "/dashboard/cookie",     label: "Cookie Banner",    icon: "fa-solid fa-cookie-bite",   desc: "GDPR / CCPA cookie consent banners", tint: "from-amber-400 to-orange-500" },
  { to: "/dashboard/age-verify", label: "Age Verification", icon: "fa-solid fa-shield-halved", desc: "Full-page age verification gates",   tint: "from-primary-500 to-primary-700" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [pages, setPages]     = useState([]);
  const [preview, setPreview] = useState(null);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    api.get("/api/pages")
      .then(res => setPages(res.data))
      .finally(() => setLoading(false));
  }, []);

  const openPreview = async (page) => {
    const { data } = await api.get(`/api/pages/${page.id}`);
    setPreviewDevice("desktop");
    setPreview(data);
  };

  const deletePage = async (id) => {
    if (!window.confirm("Delete this page?")) return;
    setDeleting(id);
    try {
      await api.delete(`/api/pages/${id}`);
      setPages(p => p.filter(x => x.id !== id));
    } finally { setDeleting(null); }
  };

  const redownload = async (page) => {
    const { data } = await api.get(`/api/pages/${page.id}`);
    downloadAsZip(data.html_content, `${page.type}-${page.id}`);
  };

  const fmt = d => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="max-w-6xl mx-auto">

      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-3xl p-7 mb-8 bg-gradient-to-r from-primary-700 via-primary-600 to-primary-500 text-white shadow-lg shadow-primary-600/20">
        <div className="absolute -right-8 -top-10 opacity-15">
          <i className="fa-solid fa-cookie-bite" style={{ fontSize: 150 }} />
        </div>
        <div className="relative">
          <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="text-primary-100 text-sm mt-1.5">Generate cookie banners and age-verification gates in a few clicks.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Pages Generated", value: pages.length, icon: "fa-solid fa-file-code", color: "#7c3aed" },
          { label: "Cookie Banners",  value: pages.filter(p => p.type === "cookie").length, icon: "fa-solid fa-cookie-bite", color: "#f59e0b" },
          { label: "Age Gates",       value: pages.filter(p => p.type === "age-verification").length, icon: "fa-solid fa-shield-halved", color: "#8b5cf6" },
        ].map(s => (
          <div key={s.label} className="card flex items-center gap-5 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: s.color + "1a" }}>
              <i className={`${s.icon} text-lg`} style={{ color: s.color }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500 font-medium">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Modules */}
      <h2 className="text-base font-semibold text-slate-700 mb-3">
        <i className="fa-solid fa-cubes mr-2 text-primary-500" />Modules
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        {MODULES.map(m => (
          <Link key={m.to} to={m.to}
            className="card group flex items-start gap-4 transition-all hover:shadow-md hover:border-primary-200 hover:-translate-y-0.5">
            <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-white bg-gradient-to-br ${m.tint}`}>
              <i className={`${m.icon} text-lg`} />
            </span>
            <div>
              <h3 className="font-semibold text-slate-800 group-hover:text-primary-700 transition-colors">{m.label}</h3>
              <p className="text-xs text-slate-500 mt-1">{m.desc}</p>
            </div>
            <i className="fa-solid fa-arrow-right ml-auto text-slate-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all self-center" />
          </Link>
        ))}
      </div>

      {/* History table */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-slate-700">
          <i className="fa-solid fa-clock-rotate-left mr-2 text-primary-500" />Recent Pages
        </h2>
        <Link to="/dashboard/history" className="text-xs text-primary-600 hover:underline font-medium">
          View all <i className="fa-solid fa-arrow-right ml-1" />
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <i className="fa-solid fa-spinner fa-spin text-2xl text-primary-500" />
        </div>
      ) : pages.length === 0 ? (
        <div className="card text-center py-12 text-slate-400">
          <i className="fa-solid fa-file-circle-xmark text-4xl mb-3" />
          <p className="text-sm">No pages yet — try a module above!</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "#faf9ff", borderBottom: "1px solid #f1f0fa" }}>
                {["Type", "Domain / Name", "Created", "Actions"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pages.slice(0, 8).map(p => {
                const m = TYPE_META[p.type] || TYPE_META.cookie;
                return (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                    <td className="px-5 py-3.5">
                      <span className={`badge ${m.color}`}>
                        <i className={`${m.icon} text-xs`} /> {m.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-700">{p.domain || "—"}</td>
                    <td className="px-5 py-3.5 text-slate-400 text-xs">{fmt(p.created_at)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-3">
                        <button onClick={() => openPreview(p)}
                          className="text-xs text-primary-600 hover:underline font-medium">
                          <i className="fa-solid fa-eye mr-1" />Preview
                        </button>
                        <button onClick={() => redownload(p)}
                          className="text-xs text-slate-500 hover:underline font-medium">
                          <i className="fa-solid fa-download mr-1" />ZIP
                        </button>
                        <button onClick={() => deletePage(p.id)} disabled={deleting === p.id}
                          className="text-xs text-red-400 hover:underline font-medium disabled:opacity-40">
                          <i className="fa-solid fa-trash mr-1" />{deleting === p.id ? "…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Preview modal */}
      {preview && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-3">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[96vw] h-[94vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-slate-100">
              <span className="font-semibold text-slate-800 truncate min-w-0">
                <i className="fa-solid fa-eye mr-2 text-primary-500" />{preview.domain || "Page Preview"}
              </span>

              {/* Device toggle */}
              <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 shrink-0">
                <button onClick={() => setPreviewDevice("desktop")}
                  className={`text-xs font-medium px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors ${previewDevice === "desktop" ? "bg-white text-primary-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                  <i className="fa-solid fa-desktop" />Desktop
                </button>
                <button onClick={() => setPreviewDevice("phone")}
                  className={`text-xs font-medium px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors ${previewDevice === "phone" ? "bg-white text-primary-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                  <i className="fa-solid fa-mobile-screen-button" />Phone
                </button>
              </div>

              <div className="flex gap-2 items-center shrink-0">
                <button onClick={() => downloadAsZip(preview.html_content, `${preview.type}-${preview.id}`)}
                  className="btn-secondary text-xs py-1.5 px-3">
                  <i className="fa-solid fa-download mr-1" />ZIP
                </button>
                <button onClick={() => setPreview(null)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none px-1">×</button>
              </div>
            </div>

            {/* Preview stage */}
            <div className="flex-1 overflow-auto bg-slate-200/70 flex justify-center p-4">
              <iframe srcDoc={preview.html_content} title="Preview"
                className="bg-white shadow-lg rounded-lg border border-slate-300 transition-all duration-300 shrink-0"
                style={previewDevice === "phone"
                  ? { width: 390, height: 844, maxWidth: "100%" }
                  : { width: "100%", height: "100%" }}
                sandbox="allow-scripts" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
