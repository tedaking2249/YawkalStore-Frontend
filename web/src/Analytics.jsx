import { useEvents } from "./dataApi";
import { useState } from "react";
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, Legend, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { products } from "../../core/data";
import { read } from "./track";
import { useChats } from "./chatStore";
import "./analytics.css";

const colors = ["#4f46e5", "#06b6d4", "#f59e0b", "#ec4899", "#10b981"];
const top = list => Object.entries(list.reduce((a, k) => ({ ...a, [k]: (a[k] || 0) + 1 }), {}))
  .sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, value]) => ({ name, value }));
const label = d => d.toLocaleDateString([], { day: "numeric", month: "short" });

function Panel({ title, empty, children, wide }) {
  return <section className={"a-card" + (wide ? " an-wide" : "")}><h3>{title}</h3>
    {empty ? <p className="empty">No data yet.</p> : <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>}
  </section>;
}
const Ranking = ({ title, data }) => <Panel title={title} empty={!data.length}>
  <BarChart data={data} layout="vertical">
    <XAxis type="number" hide /><YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12 }} />
    <Tooltip /><Bar dataKey="value" name="Count" fill={colors[0]} radius={6} />
  </BarChart></Panel>;

export function Analytics() {
  const [days, setDays] = useState(7);
  const [metric, setMetric] = useState("Page views");
  const chats = useChats();
  const start = new Date().setHours(0, 0, 0, 0) - (days - 1) * 864e5;
  const events = useEvents().filter(e => e.at >= start);
  const of = t => events.filter(e => e.type === t);
  const views = of("view"), loads = of("load"), contacts = of("contact");
  const productViews = views.filter(e => e.detail.startsWith("/product/"));
  const series = {
    "Page views": views, "Product views": productViews, "Sign-ins": of("signin"), "Sign-ups": of("signup"),
    "Contact clicks": contacts, "Errors": of("error"),
    "Messages": Object.values(chats).flatMap(t => t.messages).filter(m => m.from === "customer" && m.at >= start)
  };
  const trend = Array.from({ length: days }, (_, i) => {
    const day = new Date(start + i * 864e5);
    return { day: label(day), count: series[metric].filter(e => label(new Date(e.at)) === label(day)).length };
  });
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h + ":00", count: views.filter(e => new Date(e.at).getHours() === h).length }));
  const funnel = [["All views", views.length], ["Product views", productViews.length], ["Contact clicks", contacts.length]]
    .map(([name, value]) => ({ name, value }));
  const methods = top(contacts.map(e => e.detail));
  const load = loads.length ? Math.round(loads.reduce((s, e) => s + e.detail, 0) / loads.length) + " ms" : "-";

  return <>
    <div className="an-range">{[7, 30, 90].map(n =>
      <button key={n} className={days === n ? "on" : ""} onClick={() => setDays(n)}>{n} days</button>)}
      <span>Average load: <b>{load}</b></span></div>
    <div className="an-kpis">{Object.entries(series).map(([name, list]) =>
      <button key={name} className={"a-card" + (metric === name ? " on" : "")} onClick={() => setMetric(name)}>
        <small>{name}</small><b>{list.length}</b></button>)}</div>
    <div className="an-grid">
      <Panel wide title={metric + " over time"}>
        <AreaChart data={trend}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} width={32} /><Tooltip />
          <Area type="monotone" dataKey="count" name={metric} stroke={colors[0]} strokeWidth={3} fill={colors[0]} fillOpacity={0.15} />
        </AreaChart></Panel>
      <Ranking title="Visitor funnel" data={views.length ? funnel : []} />
      <Panel title="Contact method" empty={!methods.length}>
        <PieChart><Pie data={methods} dataKey="value" innerRadius={60} outerRadius={95} paddingAngle={4}>
          {methods.map((m, i) => <Cell key={m.name} fill={colors[i]} />)}</Pie><Tooltip /><Legend /></PieChart></Panel>
      <Ranking title="Top products" data={top(productViews.map(e => products.find(p => e.detail === "/product/" + p.id)?.name || "Removed"))} />
      <Ranking title="Top pages" data={top(views.map(e => e.detail.split("?")[0]))} />
      <Panel wide title="Busiest hours">
        <BarChart data={hours}><XAxis dataKey="hour" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} width={32} />
          <Tooltip /><Bar dataKey="count" name="Views" fill={colors[1]} radius={[6, 6, 0, 0]} /></BarChart></Panel>
    </div>
  </>;
}