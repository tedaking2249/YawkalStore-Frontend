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
// One shared formatter: creating one for every visit is what froze the page
const format = new Intl.DateTimeFormat([], { day: "numeric", month: "short" });
const label = d => format.format(d);

function Panel({ title, empty, children, wide }) {
  return <section className={"a-card" + (wide ? " an-wide" : "")}><h3>{title}</h3>
    {empty ? <p className="empty">No data yet.</p> : <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>}
  </section>;
}
const Ranking = ({ title, data }) => <Panel title={title} empty={!data.length}>
  <BarChart data={data} layout="vertical">
    <XAxis type="number" hide /><YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12 }} />
    <Tooltip /><Bar dataKey="value" name="Count" fill={colors[0]} radius={6} maxBarSize={32} isAnimationActive={false}
      label={{ position: "insideRight", fill: "#fff", fontSize: 12 }} />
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
  const counts = new Array(days).fill(0);
  for (const e of series[metric]) {
    const i = Math.round((new Date(e.at).setHours(0, 0, 0, 0) - start) / 864e5);
    if (i >= 0 && i < days) counts[i]++;
  }
  const trend = counts.map((count, i) => ({ day: label(new Date(start + i * 864e5)), count }));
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
          <Area type="monotone" dataKey="count" name={metric} stroke={colors[0]} strokeWidth={3} fill={colors[0]} fillOpacity={0.15} isAnimationActive={false} />
        </AreaChart></Panel>
      <Ranking title="Visitor funnel" data={views.length ? funnel : []} />
      <Panel title="Contact method" empty={!methods.length}>
        <PieChart><Pie data={methods} dataKey="value" innerRadius={60} outerRadius={95} paddingAngle={4} isAnimationActive={false}>
          {methods.map((m, i) => <Cell key={m.name} fill={colors[i]} />)}</Pie><Tooltip /><Legend /></PieChart></Panel>
      <Ranking title="Top products" data={top(productViews.map(e => products.find(p => e.detail === "/product/" + p.id)?.name || "Removed"))} />
      <Ranking title="Top pages" data={top(views.map(e => e.detail.split("?")[0]))} />
      <Panel wide title="Busiest hours">
        <BarChart data={hours}><XAxis dataKey="hour" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} width={32} />
          <Tooltip /><Bar dataKey="count" name="Views" fill={colors[1]} radius={[6, 6, 0, 0]} isAnimationActive={false} /></BarChart></Panel>
    </div>
  </>;
}