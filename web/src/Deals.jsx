import { useState } from "react";
import { products } from "../../core/data";
import { published } from "../../core/deals";
import { money } from "../../core/logic";
import { Grid } from "./ui";
import "./deals.css";

const types = ["Discount", "Hot deal", "New Year", "Holiday"];
const load = () => { try { return JSON.parse(localStorage.getItem("deals")) || published; } catch { return published; } };
const today = () => new Date().toLocaleDateString("en-CA");
const live = d => d.on && d.start <= today() && today() <= d.end;
export const dealFor = p => load().filter(d => live(d) && d.ids.includes(p.id)).sort((a, b) => b.percent - a.percent)[0];
export const dealPrice = p => { const d = dealFor(p); return d ? Math.round(p.price * (1 - d.percent / 100)) : p.price; };

export function Price({ p }) {
  const old = dealFor(p) ? p.price : p.was;
  return <><strong>{money(dealPrice(p))}</strong> {old > 0 && <s>{money(old)}</s>}</>;
}
export function Badge({ p }) {
  const d = dealFor(p);
  return d ? <em>{d.type} -{d.percent}%</em> : p.was > 0 ? <em>Sale</em> : null;
}
export function DealsHome(props) {
  return load().filter(live).map(d => {
    const items = products.filter(p => d.ids.includes(p.id));
    return items.length > 0 && <section key={d.id}>
      <div className="deal-banner"><b>{d.type}</b><h2>{d.title}</h2><small>{d.percent}% off until {d.end}</small></div>
      <Grid items={items} {...props} />
    </section>;
  });
}

const blank = () => ({ type: types[0], title: "", percent: 10, start: today(), end: today(), ids: [], on: true });
export function DealsAdmin() {
  const [list, setList] = useState(load);
  const [f, setF] = useState(blank);
  const [msg, setMsg] = useState("");
  const save = next => { localStorage.setItem("deals", JSON.stringify(next)); setList(next); };
  const set = (k, v) => setF({ ...f, [k]: v });
  const submit = e => {
    e.preventDefault();
    if (!f.ids.length) return setMsg("Choose at least one product.");
    if (f.end < f.start) return setMsg("The end date is before the start date.");
    const d = { ...f, percent: Number(f.percent), id: f.id || String(Date.now()) };
    save(f.id ? list.map(x => x.id === f.id ? d : x) : [d, ...list]);
    setF(blank()); setMsg("Deal saved.");
  };
  const copy = () => navigator.clipboard.writeText("export const published = " + JSON.stringify(list, null, 2) + ";\n")
    .then(() => setMsg("Copied. Paste into core/deals.js, then push."), () => setMsg("Could not copy."));
  return <div className="deals">
    <form className="deal-card" onSubmit={submit}>
      <label>Deal type<select value={f.type} onChange={e => set("type", e.target.value)}>{types.map(t => <option key={t}>{t}</option>)}</select></label>
      <label>Title<input required value={f.title} onChange={e => set("title", e.target.value)} /></label>
      <label>Discount %<input type="number" min="1" max="90" required value={f.percent} onChange={e => set("percent", e.target.value)} /></label>
      <label>Start date<input type="date" required value={f.start} onChange={e => set("start", e.target.value)} /></label>
      <label>End date<input type="date" required value={f.end} onChange={e => set("end", e.target.value)} /></label>
      <div className="deal-picks">{products.map(p => <label key={p.id}>
        <input type="checkbox" checked={f.ids.includes(p.id)} onChange={e => set("ids", e.target.checked ? [...f.ids, p.id] : f.ids.filter(i => i !== p.id))} />
        {p.brand} {p.name}</label>)}</div>
      <button className="btn">{f.id ? "Update deal" : "Create deal"}</button>
      {f.id && <button type="button" onClick={() => setF(blank())}>Cancel edit</button>}
      <p>{msg}</p>
    </form>
    <button className="btn" onClick={copy}>Copy for publishing</button>
    {list.map(d => <div className="deal-card" key={d.id}>
      <b>{d.title} (-{d.percent}%)</b>
      <small>{d.type} | {d.start} to {d.end} | {d.ids.length} products | {!d.on ? "Paused" : live(d) ? "Live" : d.start > today() ? "Scheduled" : "Ended"}</small>
      <div className="deal-actions">
        <button onClick={() => setF(d)}>Edit</button>
        <button onClick={() => save(list.map(x => x.id === d.id ? { ...x, on: !x.on } : x))}>{d.on ? "Pause" : "Resume"}</button>
        <button onClick={() => window.confirm("Delete this deal?") && save(list.filter(x => x.id !== d.id))}>Delete</button>
      </div>
    </div>)}
  </div>;
}
