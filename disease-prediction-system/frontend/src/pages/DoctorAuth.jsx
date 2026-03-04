import { useState } from "react";

const API = "http://localhost:5001/api/auth";

const C = {
  bg: "#060a0f", surface: "#0d1117", surfaceHover: "#161b22",
  border: "#21262d", accent: "#00d4aa", accentDim: "rgba(0,212,170,0.12)",
  accentGlow: "rgba(0,212,170,0.25)", danger: "#ff4757",
  dangerDim: "rgba(255,71,87,0.12)", textPrimary: "#e6edf3",
  textSecondary: "#7d8590", textMuted: "#484f58",
};

const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${C.bg}; color: ${C.textPrimary}; font-family: 'Syne', sans-serif; }
  input:-webkit-autofill {
    -webkit-box-shadow: 0 0 0 100px ${C.surface} inset !important;
    -webkit-text-fill-color: ${C.textPrimary} !important;
  }
  @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
  @keyframes scanline { 0%,100%{transform:translateY(-100%)} 50%{transform:translateY(100vh)} }
  @keyframes spin { to { transform:rotate(360deg); } }
`;

function Spinner({ size = 18, color = C.bg }) {
  return <div style={{ width: size, height: size, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.15)", borderTopColor: color, animation: "spin 0.7s linear infinite", flexShrink: 0 }} />;
}

function Alert({ type = "error", msg }) {
  if (!msg) return null;
  const isErr = type === "error";
  return (
    <div style={{ display: "flex", gap: 8, padding: "11px 14px", background: isErr ? C.dangerDim : C.accentDim, border: `1px solid ${isErr ? "rgba(255,71,87,0.3)" : "rgba(0,212,170,0.3)"}`, borderRadius: 8, fontSize: 13, color: isErr ? C.danger : C.accent, animation: "fadeUp 0.3s ease" }}>
      {isErr ? "⚠ " : "✓ "}{msg}
    </div>
  );
}

function Input({ label, type = "text", value, onChange, placeholder, required, hint }) {
  const [focused, setFocused] = useState(false);
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.textSecondary, fontFamily: "'DM Mono', monospace" }}>
        {label}{required && <span style={{ color: C.accent }}> *</span>}
      </label>
      <div style={{ position: "relative" }}>
        <input type={isPw && show ? "text" : type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required={required}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{ width: "100%", padding: `12px ${isPw ? "56px" : "14px"} 12px 14px`, background: focused ? C.surfaceHover : C.surface, border: `1px solid ${focused ? C.accent : C.border}`, borderRadius: 8, color: C.textPrimary, fontSize: 14, fontFamily: "'Syne', sans-serif", outline: "none", transition: "all 0.2s", boxShadow: focused ? `0 0 0 3px ${C.accentDim}` : "none" }} />
        {isPw && <button type="button" onClick={() => setShow(v => !v)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: C.textMuted, fontSize: 11, fontFamily: "'DM Mono', monospace" }}>{show ? "HIDE" : "SHOW"}</button>}
      </div>
      {hint && <p style={{ fontSize: 11, color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{hint}</p>}
    </div>
  );
}

function Btn({ children, type = "button", loading, onClick, fullWidth }) {
  return (
    <button type={type} onClick={onClick} disabled={loading} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "13px 20px", borderRadius: 8, border: "none", background: C.accent, color: C.bg, fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, cursor: loading ? "wait" : "pointer", width: fullWidth ? "100%" : "auto", transition: "all 0.2s", opacity: loading ? 0.8 : 1, boxShadow: `0 0 20px ${C.accentGlow}` }}>
      {loading ? <Spinner size={16} /> : children}
    </button>
  );
}

function LeftPanel() {
  return (
    <div style={{ flex: "0 0 400px", background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", padding: "60px 48px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: 240, height: 240, background: `radial-gradient(circle at top left, ${C.accentDim}, transparent 70%)`, pointerEvents: "none" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 60 }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: C.bg, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>⚕️</div>
        <div>
          <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: -0.5 }}>MediPredict</div>
          <div style={{ fontSize: 10, color: C.accent, fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em" }}>AI DIAGNOSTIC SYSTEM</div>
        </div>
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", color: C.accent, letterSpacing: "0.12em", marginBottom: 14 }}>// RESTRICTED ACCESS</p>
        <h1 style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.1, letterSpacing: -1.5, marginBottom: 20 }}>Doctor<br />Portal</h1>
        <p style={{ fontSize: 14, color: C.textSecondary, lineHeight: 1.75, marginBottom: 44 }}>Secure access to AI-powered disease prediction for diabetes, heart disease, and Parkinson's.</p>
        {[["🔒", "Doctor-only verified access"], ["🧠", "3 AI diagnostic models"], ["📊", "Real-time risk assessment"]].map(([icon, text], i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: C.accentDim, border: "1px solid rgba(0,212,170,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>{icon}</div>
            <span style={{ fontSize: 13, color: C.textSecondary }}>{text}</span>
          </div>
        ))}
      </div>
      <div style={{ padding: "13px 16px", background: "rgba(255,71,87,0.06)", border: "1px solid rgba(255,71,87,0.2)", borderRadius: 8, marginTop: 32 }}>
        <p style={{ fontSize: 11, color: C.danger, fontFamily: "'DM Mono', monospace", lineHeight: 1.6 }}>⚠ Unauthorized access is strictly prohibited.</p>
      </div>
    </div>
  );
}

function LoginForm({ onSwitch, onSuccess }) {
  const [email, setEmail] = useState("doctor@medipredict.com");
  const [password, setPassword] = useState("Doctor@1234");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const res = await fetch(`${API}/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim().toLowerCase(), password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      localStorage.setItem("mp_token", data.token);
      localStorage.setItem("mp_doctor", JSON.stringify(data.doctor));
      onSuccess();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ animation: "fadeUp 0.5s ease both" }}>
      <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, marginBottom: 8 }}>Sign In</h2>
      <p style={{ fontSize: 14, color: C.textSecondary, marginBottom: 24 }}>Access your diagnostic dashboard.</p>
      <div style={{ padding: "11px 14px", background: C.accentDim, border: "1px solid rgba(0,212,170,0.2)", borderRadius: 8, marginBottom: 28, fontFamily: "'DM Mono', monospace", fontSize: 12, color: C.accent }}>
        <span style={{ color: C.textMuted }}>// demo: </span>doctor@medipredict.com / Doctor@1234
      </div>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <Input label="Email" type="email" value={email} onChange={setEmail} placeholder="doctor@hospital.com" required />
        <Input label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" required />
        <Alert msg={error} />
        <Btn type="submit" loading={loading} fullWidth>Sign In to Dashboard →</Btn>
      </form>
      <p style={{ textAlign: "center", marginTop: 22, fontSize: 13, color: C.textSecondary }}>
        New doctor?{" "}
        <button onClick={onSwitch} style={{ background: "none", border: "none", color: C.accent, cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 700 }}>Register here</button>
      </p>
    </div>
  );
}

function RegisterForm({ onSwitch, onSuccess }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", license_number: "", specialization: "General Medicine", hospital: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const set = k => v => setForm(f => ({ ...f, [k]: v }));
  const specs = ["General Medicine","Cardiology","Neurology","Endocrinology","Internal Medicine","Emergency Medicine","Oncology","Psychiatry","Radiology","Other"];

  const submit = async (e) => {
    e.preventDefault(); setError(""); setSuccess(""); setLoading(true);
    try {
      const res = await fetch(`${API}/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      setSuccess("Account created! Signing you in...");
      localStorage.setItem("mp_token", data.token);
      localStorage.setItem("mp_doctor", JSON.stringify(data.doctor));
      setTimeout(() => onSuccess(), 1200);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ animation: "fadeUp 0.5s ease both" }}>
      <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, marginBottom: 8 }}>Register</h2>
      <p style={{ fontSize: 14, color: C.textSecondary, marginBottom: 24 }}>Create your verified doctor account.</p>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 15 }}>
        <Input label="Full Name" value={form.name} onChange={set("name")} placeholder="Dr. Jane Smith" required />
        <Input label="Email" type="email" value={form.email} onChange={set("email")} placeholder="you@hospital.com" required />
        <Input label="Password" type="password" value={form.password} onChange={set("password")} placeholder="Min. 8 characters" required hint="At least 8 characters" />
        <Input label="Medical License Number" value={form.license_number} onChange={set("license_number")} placeholder="e.g. LIC-12345" required />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: C.textSecondary, fontFamily: "'DM Mono', monospace" }}>Specialization <span style={{ color: C.accent }}>*</span></label>
          <select value={form.specialization} onChange={e => set("specialization")(e.target.value)} style={{ padding: "12px 14px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, color: C.textPrimary, fontSize: 14, fontFamily: "'Syne', sans-serif", outline: "none" }}>
            {specs.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <Input label="Hospital / Clinic (optional)" value={form.hospital} onChange={set("hospital")} placeholder="General Hospital" />
        <Alert msg={error} />
        <Alert type="success" msg={success} />
        <Btn type="submit" loading={loading} fullWidth>Create Account →</Btn>
      </form>
      <p style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: C.textSecondary }}>
        Already registered?{" "}
        <button onClick={onSwitch} style={{ background: "none", border: "none", color: C.accent, cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 700 }}>Sign in</button>
      </p>
    </div>
  );
}

export default function DoctorAuth({ onAuthChange }) {
  const [view, setView] = useState("login");

  const handleSuccess = () => {
    if (onAuthChange) onAuthChange();
    window.location.href = "/dashboard";
  };

  return (
    <>
      <style>{globalCSS}</style>
      <div style={{ minHeight: "100vh", display: "flex", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "fixed", inset: 0, backgroundImage: `linear-gradient(${C.border} 1px, transparent 1px), linear-gradient(90deg, ${C.border} 1px, transparent 1px)`, backgroundSize: "60px 60px", opacity: 0.25, pointerEvents: "none", zIndex: 0 }} />
        <div style={{ position: "fixed", top: "5%", right: "5%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,212,170,0.05), transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
        <LeftPanel />
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 40px", position: "relative", zIndex: 1 }}>
          <div style={{ width: "100%", maxWidth: 420 }}>
            <div style={{ display: "flex", gap: 4, marginBottom: 36, background: C.surface, padding: 4, borderRadius: 10, border: `1px solid ${C.border}` }}>
              {[["login", "Sign In"], ["register", "Register"]].map(([v, label]) => (
                <button key={v} onClick={() => setView(v)} style={{ flex: 1, padding: "9px 16px", border: "none", borderRadius: 7, background: view === v ? C.accentDim : "transparent", color: view === v ? C.accent : C.textSecondary, fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all 0.2s", borderBottom: view === v ? `2px solid ${C.accent}` : "2px solid transparent" }}>{label}</button>
              ))}
            </div>
            {view === "login"
              ? <LoginForm onSwitch={() => setView("register")} onSuccess={handleSuccess} />
              : <RegisterForm onSwitch={() => setView("login")} onSuccess={handleSuccess} />}
          </div>
        </div>
      </div>
    </>
  );
}