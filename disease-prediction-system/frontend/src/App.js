import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from "react-router-dom";
import {
  LayoutDashboard, Stethoscope, History, BarChart3, Cpu, Heart, Activity, LogOut, ChevronDown,
} from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Predict from "./pages/Predict";
import HistoryPage from "./pages/HistoryPage";
import Analytics from "./pages/Analytics";
import Models from "./pages/Models";
import DoctorAuth from "./pages/DoctorAuth";

// ─── Nav Items ────────────────────────────────────────────────
const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/predict", icon: Stethoscope, label: "Predict" },
  { to: "/history", icon: History, label: "History" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/models", icon: Cpu, label: "Models" },
];

// ─── Auth Helpers ─────────────────────────────────────────────
function getDoctor() {
  try { return JSON.parse(localStorage.getItem("mp_doctor")); }
  catch { return null; }
}
function getToken() { return localStorage.getItem("mp_token"); }
function clearAuth() {
  localStorage.removeItem("mp_token");
  localStorage.removeItem("mp_doctor");
}

// ─── Doctor Badge ─────────────────────────────────────────────
function DoctorBadge({ doctor, onLogout }) {
  const [open, setOpen] = useState(false);
  const initials = doctor?.name
    ? doctor.name.replace("Dr.", "").trim().split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : "DR";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800/50 transition-all duration-200"
      >
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-lg">
          {initials}
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className="text-sm font-semibold text-white truncate">{doctor?.name || "Doctor"}</p>
          <p className="text-[10px] text-gray-500 truncate">{doctor?.specialization || "Physician"}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-700/60 rounded-xl overflow-hidden shadow-xl z-50">
          <div className="px-4 py-3 border-b border-slate-700/60">
            <p className="text-xs text-gray-400 truncate">{doctor?.email}</p>
            <p className="text-[10px] text-gray-600 mt-0.5">License: {doctor?.license_number}</p>
          </div>
          <button
            onClick={() => { setOpen(false); onLogout(); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors duration-150"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────
export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAuth, setIsAuth] = useState(!!getToken());
  const [doctor, setDoctor] = useState(getDoctor());

  useEffect(() => {
    const sync = () => {
      const token = getToken();
      setIsAuth(!!token);
      setDoctor(token ? getDoctor() : null);
    };
    const interval = setInterval(sync, 1000);
    window.addEventListener("storage", sync);
    return () => { clearInterval(interval); window.removeEventListener("storage", sync); };
  }, []);

  const handleLogin = () => {
    setIsAuth(true);
    setDoctor(getDoctor());
  };

  const handleLogout = () => {
    clearAuth();
    setIsAuth(false);
    setDoctor(null);
  };

  // Not authenticated → show login page
  if (!isAuth) {
    return <DoctorAuth onAuthChange={handleLogin} />;
  }

  // Authenticated → show full app
  return (
    <Router>
      <div className="flex h-screen overflow-hidden bg-slate-950">

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800/60
                      transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto
                      ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800/60">
            <div className="relative">
              <Heart className="w-8 h-8 text-blue-400" fill="currentColor" />
              <Activity className="w-4 h-4 text-teal-400 absolute -bottom-0.5 -right-1" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 via-teal-400 to-purple-400 bg-clip-text text-transparent">
                MediPredict AI
              </h1>
              <p className="text-[10px] text-gray-500 tracking-wider uppercase">Disease Prediction</p>
            </div>
          </div>

          {/* Doctor profile badge */}
          <div className="px-3 py-3 border-b border-slate-800/60">
            <DoctorBadge doctor={doctor} onLogout={handleLogout} />
          </div>

          {/* Nav links */}
          <nav className="flex flex-col gap-1 p-4">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive
                    ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border border-blue-500/20 shadow-lg shadow-blue-500/5"
                    : "text-gray-400 hover:text-white hover:bg-slate-800/50"
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Bottom card */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="glass-card p-4">
              <p className="text-xs text-gray-500 mb-1">Powered by</p>
              <p className="text-sm font-semibold text-gray-300">scikit-learn + Flask</p>
              <div className="flex gap-1 mt-2">
                <span className="badge bg-teal-500/20 text-teal-400">Diabetes</span>
                <span className="badge bg-blue-500/20 text-blue-400">Heart</span>
                <span className="badge bg-purple-500/20 text-purple-400">Parkinson's</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          {/* Mobile header */}
          <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-slate-800/60 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-30">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-400 hover:text-white p-1">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Heart className="w-6 h-6 text-blue-400" fill="currentColor" />
            <span className="font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              MediPredict AI
            </span>
            <button onClick={handleLogout} className="ml-auto text-gray-500 hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </header>

          <div className="p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/predict" element={<Predict />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/models" element={<Models />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>

      </div>
    </Router>
  );
}