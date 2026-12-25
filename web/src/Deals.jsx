import "./dash.css";
import { saveDeals } from "./dataApi";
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
const plus = (date, days) => { const d = new Date(date + "T12:00"); d.setDate(d.getDate() + days); return d.toLocaleDateString("en-CA"); };

export function DealsAdmin() {
  const [list, setList] = useState(load);
  const [f, setF] = useState(blank);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const save = next => { localStorage.setItem("deals", JSON.stringify(next)); setList(next); saveDeals(next); };
  const set = (k, v) => { setF(old => ({ ...old, [k]: v })); setMsg(""); };
  const pick = id => set("ids", f.ids.includes(id) ? f.ids.filter(i => i !== id) : [...f.ids, id]);
  const shown = products.filter(p => (p.brand + " " + p.name).toLowerCase().includes(q.toLowerCase()));
  const chip = (on, label, click) => <button type="button" key={label} className={on ? "on" : ""} aria-pressed={on} onClick={click}>{label}</button>;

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

  const status = d => !d.on ? "Paused" : live(d) ? "Live" : d.start > today() ? "Scheduled" : "Ended";
  return <div className="dl-layout">
    <form className="dl-form" onSubmit={submit}>
      <section className="a-card"><h3>Deal details</h3>
        <div className="deal-chips">{types.map(t => chip(f.type === t, t, () => set("type", t)))}</div>
        <input required placeholder="Deal title" aria-label="Deal title" value={f.title} onChange={e => set("title", e.target.value)} />
      </section>
      <section className="a-card"><h3>Discount <b>{f.percent}%</b></h3>
        <input type="range" min="1" max="90" aria-label="Discount percent" value={f.percent} onChange={e => set("percent", Number(e.target.value))} />
        <div className="deal-chips">{[5, 10, 20, 30, 50].map(n => chip(f.percent === n, n + "%", () => set("percent", n)))}</div>
      </section>
      <section className="a-card"><h3>Duration</h3>
        <div className="deal-dates">
          <label>Start date<input type="date" required value={f.start} onChange={e => set("start", e.target.value)} /></label>
          <label>End date<input type="date" required min={f.start} value={f.end} onChange={e => set("end", e.target.value)} /></label>
        </div>
        <div className="deal-chips">{[["1 day", 0], ["1 week", 6], ["2 weeks", 13], ["1 month", 29]].map(([label, n]) =>
          chip(f.end === plus(f.start, n), label, () => set("end", plus(f.start, n))))}</div>
      </section>
      <section className="a-card"><h3>Products <b>{f.ids.length} selected</b></h3>
        <input type="search" placeholder="Search products" aria-label="Search products" value={q} onChange={e => setQ(e.target.value)} />
        <div className="dl-picks">{shown.map(p => {
          const on = f.ids.includes(p.id);
          return <button type="button" key={p.id} className={on ? "on" : ""} aria-pressed={on} onClick={() => pick(p.id)}>
            <b>{p.brand} {p.name}</b>
            <small>{on ? <><s>{money(p.price)}</s> {money(Math.round(p.price * (1 - f.percent / 100)))}</> : money(p.price)}</small>
          </button>;
        })}</div>
      </section>
    </form>
    <div className="dl-side">
      <div className="dl-preview"><span>{f.type}</span><b>-{f.percent}%</b><h2>{f.title || "Your deal title"}</h2><small>{f.start} to {f.end}</small></div>
      <button className="btn" onClick={() => document.querySelector(".dl-form").requestSubmit()}>{f.id ? "Update deal" : "Create deal"}</button>
      {f.id && <button onClick={() => setF(blank())}>Cancel edit</button>}
      {msg && <p role="status">{msg}</p>}
      <section className="a-card"><h3>Your deals <b>{list.length}</b></h3>
        {!list.length && <p className="empty">No deals yet.</p>}
        {list.map(d => <div className="dl-item" key={d.id}>
          <div><b>{d.title}</b><span className={"dl-tag " + status(d)}>{status(d)}</span></div>
          <small>-{d.percent}% | {d.start} to {d.end} | {d.ids.length} products</small>
          <div className="deal-chips">
            <button onClick={() => { setF(d); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
            <button onClick={() => save(list.map(x => x.id === d.id ? { ...x, on: !x.on } : x))}>{d.on ? "Pause" : "Resume"}</button>
            <button onClick={() => window.confirm("Delete this deal?") && save(list.filter(x => x.id !== d.id))}>Delete</button>
          </div>
        </div>)}
        <button onClick={copy}>Copy for publishing</button>
      </section>
    </div>
  </div>;
}
