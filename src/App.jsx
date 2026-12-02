import { useState } from "react";
import { lines } from "./data/stations";
import { findRoute } from "./utils/findRoute";
import { buildHindiSteps, speak } from "./utils/speak";

const allStations = [
  ...new Set(Object.values(lines).flatMap((l) => l.stations)),
].sort();

const CREAM = "#faf3e3";
const INK = "#1a1a1a";
const ORANGE = "#cc5500";

function Logo() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" aria-label="Mujhe Yaha Jana Hai logo">
      <rect width="48" height="48" rx="12" fill={ORANGE} />
      <path d="M6 36 H42" stroke={CREAM} strokeWidth="3" strokeLinecap="round" strokeDasharray="6 4" />
      <path
        d="M24 8 C17.5 8 13 12.8 13 18.6 C13 26 24 35 24 35 C24 35 35 26 35 18.6 C35 12.8 30.5 8 24 8 Z"
        fill={CREAM}
      />
      <circle cx="24" cy="18.5" r="4.5" fill={INK} />
    </svg>
  );
}

const s = {
  page: {
    minHeight: "100vh",
    background: CREAM,
    color: INK,
    fontFamily: "system-ui, sans-serif",
    padding: "24px 16px 40px",
    maxWidth: 480,
    margin: "0 auto",
    boxSizing: "border-box",
  },
  header: { display: "flex", alignItems: "center", gap: 12, marginBottom: 24 },
  title: { fontSize: 26, lineHeight: 1.1, margin: 0, fontWeight: 800 },
  sub: { margin: "2px 0 0", color: ORANGE, fontSize: 13, fontWeight: 700, letterSpacing: 1 },
  label: { display: "block", margin: "14px 0 6px", fontSize: 18, fontWeight: 700 },
  select: {
    width: "100%",
    padding: 14,
    fontSize: 18,
    borderRadius: 12,
    border: `2px solid ${INK}`,
    background: "#fff",
    color: INK,
  },
  btn: {
    width: "100%",
    marginTop: 20,
    padding: 16,
    fontSize: 20,
    fontWeight: 800,
    borderRadius: 14,
    border: `2px solid ${INK}`,
    background: ORANGE,
    color: CREAM,
    cursor: "pointer",
    boxShadow: `4px 4px 0 ${INK}`,
  },
  btnAlt: {
    background: INK,
    color: CREAM,
    boxShadow: `4px 4px 0 ${ORANGE}`,
  },
  error: { color: "#b91c1c", marginTop: 12, fontSize: 16, fontWeight: 600 },
  card: (color) => ({
    marginTop: 16,
    padding: 18,
    borderRadius: 16,
    background: "#fff",
    border: `2px solid ${INK}`,
    borderLeft: `12px solid ${color}`,
  }),
  stepNo: { fontSize: 13, color: ORANGE, fontWeight: 800, letterSpacing: 1 },
  big: { fontSize: 22, fontWeight: 800, margin: "6px 0" },
  footer: { marginTop: 32, fontSize: 12, color: "#6b6b6b", textAlign: "center" },
};

export default function App() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [legs, setLegs] = useState(null);
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState("");

  const handleGo = () => {
    if (!from || !to) return setError("Pehle dono station chuniye");
    if (from === to) return setError("Dono station same hain");

    const result = findRoute(from, to);
    if (!result) return setError("Is route ka rasta nahi mila");

    const hindi = buildHindiSteps(result);
    setError("");
    setLegs(result);
    setSteps(hindi);
    speak(hindi);
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <Logo />
        <div>
          <h1 style={s.title}>Mujhe Yaha Jana Hai</h1>
          <p style={s.sub}>DELHI METRO GUIDE</p>
        </div>
      </div>

      <label style={s.label}>Main yaha hoon</label>
      <select style={s.select} value={from} onChange={(e) => setFrom(e.target.value)}>
        <option value="">Station chuniye</option>
        {allStations.map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>

      <label style={s.label}>Mujhe yaha jana hai</label>
      <select style={s.select} value={to} onChange={(e) => setTo(e.target.value)}>
        <option value="">Station chuniye</option>
        {allStations.map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>

      <button style={s.btn} onClick={handleGo}>
        Route batao 🔊
      </button>

      {error && <p style={s.error}>{error}</p>}

      {legs &&
        legs.map((leg, i) => (
          <div key={i} style={s.card(leg.color)}>
            <div style={s.stepNo}>STEP {i + 1}</div>
            <div style={s.big}>{leg.from} se {leg.lineName} lijiye</div>
            <div>➡️ {leg.direction}</div>
            <div style={s.big}>
              {leg.stops} station baad {leg.to} par utariye
            </div>
          </div>
        ))}

      {legs && (
        <button style={{ ...s.btn, ...s.btnAlt, marginTop: 24 }} onClick={() => speak(steps)}>
          Dobara suno 🔊
        </button>
      )}

      <p style={s.footer}>Unofficial guide. Not affiliated with DMRC.</p>
    </div>
  );
}