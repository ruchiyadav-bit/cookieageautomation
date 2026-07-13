import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { to: "/dashboard",             label: "Dashboard",        icon: "fa-solid fa-gauge",           end: true },
  { to: "/dashboard/cookie",      label: "Cookie Banner",    icon: "fa-solid fa-cookie-bite" },
  { to: "/dashboard/age-verify",  label: "Age Verification", icon: "fa-solid fa-shield-halved" },
  { to: "/dashboard/history",     label: "Page History",     icon: "fa-solid fa-clock-rotate-left" },
  { to: "/dashboard/settings",    label: "Settings",         icon: "fa-solid fa-gear" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const initials = (user?.name || user?.email || "?").trim().charAt(0).toUpperCase();

  return (
    <aside
      style={{ width: collapsed ? 72 : 252 }}
      className="min-h-screen bg-white border-r border-slate-200 flex flex-col shrink-0 transition-all duration-200"
    >
      {/* Logo row */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-100">
        {!collapsed && (
          <span className="flex items-center gap-2 font-extrabold text-slate-800 text-sm tracking-tight truncate">
            <span className="w-8 h-8 rounded-xl flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-700 text-white shrink-0">
              <i className="fa-solid fa-cookie-bite text-sm" />
            </span>
            Cookie Automation
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto p-1.5 rounded-lg transition-colors hover:bg-slate-100 text-slate-400 hover:text-slate-700"
        >
          <i className={`fa-solid ${collapsed ? "fa-chevron-right" : "fa-chevron-left"} text-xs`} />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {!collapsed && <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Menu</p>}
        {NAV.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
               ${isActive
                 ? "bg-primary-50 text-primary-700"
                 : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
               }`
            }
          >
            {({ isActive }) => (
              <>
                <i className={`${item.icon} w-4 text-center shrink-0 ${isActive ? "text-primary-600" : ""}`} style={{ fontSize: 14 }} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="px-3 py-3 border-t border-slate-100">
        {!collapsed && (
          <div className="flex items-center gap-2.5 px-2 pb-2.5">
            <span className="w-8 h-8 rounded-full flex items-center justify-center bg-primary-100 text-primary-700 text-xs font-bold shrink-0">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">{user?.name}</p>
              <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={() => { logout(); navigate("/login"); }}
          title={collapsed ? "Logout" : undefined}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <i className="fa-solid fa-right-from-bracket w-4 text-center shrink-0" style={{ fontSize: 14 }} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
