import { useState } from "react";
import { Link } from "react-router-dom";
import { products } from "../../core/data";
import { allCustomers } from "./auth";
import { read } from "./track";
import { useChats } from "./chatStore";

const when = at => at ? new Date(at).toLocaleString([], { dateStyle: "short", timeStyle: "short" }) : "Never";
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const names = { view: "Viewed", signin: "Signed in", contact: "Contacted via", load: "Loaded in (ms)", error: "Error" };

export function UsersPage() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [, setVersion] = useState(0);
  const chats = useChats();
  const events = read("events", []), blocked = read("blocked", []), registered = read("users", []);
  const block = email => {
    save("blocked", blocked.includes(email) ? blocked.filter(e => e !== email) : [...blocked, email]);
    setVersion(v => v + 1);
  };
  const remove = email => {
    if (!window.confirm("Delete this account?")) return;
    save("users", registered.filter(u => u.email !== email));
    setVersion(v => v + 1);
  };
  const shown = allCustomers().filter(u => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  return <section className="a-card">
    <input className="a-search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search users" />
    {shown.map(u => {
      const mine = events.filter(e => e.user === u.email).reverse();
      const sent = chats[u.email]?.messages.filter(m => m.from === "customer").length || 0;
      const off = blocked.includes(u.email);
      return <div key={u.email}>
        <div className="a-item">
          <span className="a-dot">{u.name[0]}</span>
          <div><b>{u.name} {off && <span className="a-danger">(Blocked)</span>}</b>
            <small>{u.email} - last seen {when(mine[0]?.at)} - {sent} messages</small></div>
          <button onClick={() => setOpen(open === u.email ? null : u.email)}>Activity</button>
          <Link className="btn" to={"/chat?user=" + encodeURIComponent(u.email)}>Chat</Link>
          <button onClick={() => block(u.email)}>{off ? "Unblock" : "Block"}</button>
          {registered.some(r => r.email === u.email) && <button className="a-danger" onClick={() => remove(u.email)}>Delete</button>}
        </div>
        {open === u.email && <ul className="a-log">
          {!mine.length && <li>No activity yet.</li>}
          {mine.slice(0, 15).map((e, i) => <li key={i}>{when(e.at)} - {names[e.type]} {e.detail !== u.email && e.detail}</li>)}
        </ul>}
      </div>;
    })}
  </section>;
}

const top = list => Object.entries(list.reduce((a, k) => ({ ...a, [k]: (a[k] || 0) + 1 }), {}))
  .sort((a, b) => b[1] - a[1]).slice(0, 5);

function Bars({ title, rows }) {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return <section className="a-card"><h3>{title}</h3>
    {!rows.length && <p className="empty">No data yet.</p>}
    {rows.map(([label, n]) => <div className="a-meter" key={label}><span className="a-label">{label}</span>
      <i><u style={{ width: `${n / max * 100}%` }} /></i><b>{n}</b></div>)}
  </section>;
}

export function Analytics() {
  const [days, setDays] = useState(7);
  const chats = useChats();
  const since = days ? new Date().setHours(0, 0, 0, 0) - (days - 1) * 864e5 : 0;
  const events = read("events", []).filter(e => e.at >= since);
  const of = t => events.filter(e => e.type === t);
  const views = of("view"), loads = of("load");
  const productViews = views.filter(e => e.detail.startsWith("/product/"));
  const messages = Object.values(chats).flatMap(t => t.messages).filter(m => m.from === "customer" && m.at >= since);
  const stats = [["Page views", views.length], ["Product views", productViews.length], ["Sign-ins", of("signin").length],
    ["New sign-ups", of("signup").length], ["Contact clicks", of("contact").length], ["Customer messages", messages.length],
    ["Avg load time", loads.length ? Math.round(loads.reduce((s, e) => s + e.detail, 0) / loads.length) + " ms" : "-"],
    ["Errors", of("error").length]];
  const daily = Object.entries(views.reduce((a, e) => {
    const d = new Date(e.at).toLocaleDateString([], { day: "numeric", month: "short" });
    return { ...a, [d]: (a[d] || 0) + 1 };
  }, {})).slice(-14);
  const productName = path => products.find(p => path === "/product/" + p.id)?.name || "Removed product";
  return <>
    <select value={days} onChange={e => setDays(Number(e.target.value))}>
      <option value="1">Today</option><option value="7">Last 7 days</option>
      <option value="30">Last 30 days</option><option value="0">All time</option></select>
    <div className="a-stats">{stats.map(([k, v]) => <div className="a-card" key={k}><small>{k}</small><h2>{v}</h2></div>)}</div>
    <div className="a-cols">
      <Bars title="Views per day" rows={daily} />
      <Bars title="Top pages" rows={top(views.map(e => e.detail.split("?")[0]))} />
      <Bars title="Top products" rows={top(productViews.map(e => productName(e.detail)))} />
      <Bars title="Top searches" rows={top(views.filter(e => e.detail.startsWith("/shop?q=")).map(e => decodeURIComponent(e.detail.slice(8))).filter(Boolean))} />
      <Bars title="Contact method" rows={top(of("contact").map(e => e.detail))} />
    </div>
  </>;
}