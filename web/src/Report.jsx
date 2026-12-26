import { ShieldCheck } from "lucide-react";
import "./quality.css";
export default function Report({ p }) {
  const r = p.inspection;
  if (!r) return null;
  const rows = [["Condition grade", r.grade + { A: " - Like new", B: " - Good", C: " - Visible wear" }[r.grade]],
    ["Battery health", r.battery ? r.battery + "%" : "Not tested"], ["Screen", r.screen || "Not stated"],
    ["Repairs", r.repairs || "None reported"], ["IMEI", r.imei === "yes" ? "Checked" : "Not checked"]];
  return <section className="q-card q-report"><h3><ShieldCheck size={20} /> Inspection report</h3>
    <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>;
}
