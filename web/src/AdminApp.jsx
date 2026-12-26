import { RepairsAdmin } from "./Repairs";
import { Wrench } from "lucide-react";
import DashboardPage from "./DashboardPage";
import { UsersPage } from "./Users";
import { Analytics } from "./Analytics";
import { BarChart3 } from "lucide-react";
import { LangButton } from "./i18n";
import { useState } from "react";
import { Routes, Route, NavLink, Link, Navigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, MessageCircle, Users, LogOut, Smartphone, Headphones, Clock, Wallet, Pencil, Trash2 } from "lucide-react";
import { products } from "../../core/data";
import { money } from "../../core/logic";
import { persist, allCustomers } from "./auth";
import { useChats, preview, shortTime } from "./chatStore";
import { Chat } from "./Chat";
import { Chats } from "./Chats";
import { DealsAdmin } from "./Deals";
import "./admin.css";
import "./admin-polish.css";

const chatLink = email => "/chat?user=" + encodeURIComponent(email);
const Dot = ({ text }) => <span className="a-dot">{text?.[0]}</span>;
const Card = ({ title, children }) => <section className="a-card">{title && <h3>{title}</h3>}{children}</section>;

import { Heart } from "lucide-react";
import { unread } from "./chatStore";
import { read as saved } from "./track";

function Counters() {
  const threads = Object.values(useChats());
  const messages = threads.reduce((n, t) => n + t.messages.filter(m => m.from === "customer").length, 0);
  const fresh = threads.reduce((n, t) => n + unread(t, "admin"), 0);
  const requests = saved("exchanges", []);
  const pending = requests.filter(r => r.status === "Pending").length;
  const stats = [["Customer messages", messages, fresh + " unread", MessageCircle],
    ["Exchange requests", requests.length, pending + " pending", Repeat],
    ["Favorites", saved("favs", []).length, "saved items", Heart]];
  return <div className="a-stats" style={{ marginBottom: 16 }}>{stats.map(([label, value, note, Icon]) =>
    <div className="a-card a-stat" key={label}><i><Icon size={20} /></i><div><small>{label}</small><b>{value}</b><small>{note}</small></div></div>)}</div>;
}

function Dashboard() {
  const waiting = Object.entries(useChats()).filter(([, t]) => t.messages.at(-1)?.from === "customer");
  const count = c => products.filter(p => p.category === c).length;
  const brands = Object.entries(products.reduce((a, p) => ({ ...a, [p.brand]: (a[p.brand] || 0) + 1 }), {}))
    .sort((a, b) => b[1] - a[1]);
  const stats = [["Listings", products.length, Package], ["Phones", count("phone"), Smartphone],
    ["Accessories", count("accessory"), Headphones], ["Customers", allCustomers().length, Users],
    ["Awaiting reply", waiting.length, Clock], ["Listed value", money(products.reduce((s, p) => s + p.price, 0)), Wallet]];
  return <>
    <Counters />
    <div className="a-stats">{stats.map(([label, value, Icon]) =>
      <div className="a-card a-stat" key={label}><i><Icon size={20} /></i><div><small>{label}</small><b>{value}</b></div></div>)}</div>
    <div className="a-cols">
      <Card title="Listings by brand">{brands.map(([b, n]) =>
        <div className="a-meter" key={b}><span>{b}</span><i><u style={{ width: `${n / products.length * 100}%` }} /></i><b>{n}</b></div>)}</Card>
      <Card title="Needs a reply">
        {!waiting.length && <p className="empty">You are all caught up.</p>}
        {waiting.map(([email, t]) => <Link className="a-item" key={email} to={chatLink(email)}>
          <Dot text={t.name} /><div><b>{t.name}</b><small>{preview(t.messages.at(-1))}</small></div>
          <small>{shortTime(t.messages.at(-1).at)}</small></Link>)}
      </Card>
    </div>
  </>;
}

function Listings() {
  const [, setVersion] = useState(0);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState("");
  const refresh = () => { persist(); setEdit(null); setVersion(v => v + 1); };
  const save = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    d.price = Number(d.price);
    d.was = edit && d.price < edit.was ? edit.was : 0;
    if (edit) Object.assign(edit, d);
    else products.push({ ...d, id: String(Date.now()), colors: ["#4f46e5", "#22d3ee"],
      description: d.name + ", available at the store.", seller: products[0].seller });
    e.target.reset();
    refresh();
  };
  const remove = p => {
    if (products.length === 1 || !window.confirm(`Delete ${p.name}?`)) return;
    products.splice(products.indexOf(p), 1);
    refresh();
  };
  const field = (name, label, type = "text") =>
    <label>{label}<input name={name} type={type} min="1" defaultValue={edit?.[name]} required /></label>;
  const shown = products.filter(p => `${p.brand} ${p.name}`.toLowerCase().includes(q.toLowerCase()));
  return <>
    <Card title={edit ? "Edit listing" : "Add listing"}>
      <form className="a-form" key={edit?.id || "new"} onSubmit={save}>
        {field("brand", "Brand")}{field("name", "Model name")}{field("price", "Price (ETB)", "number")}
        <label>Category<select name="category" defaultValue={edit?.category}><option value="phone">Phone</option><option value="accessory">Accessory</option></select></label>
        <label>Condition<select name="condition" defaultValue={edit?.condition}><option>New</option><option>Used</option></select></label>
        <button className="btn">{edit ? "Save changes" : "Add listing"}</button>
        {edit && <button type="button" onClick={() => setEdit(null)}>Cancel</button>}
      </form>
    </Card>
    <Card>
      <input className="a-search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search listings" />
      {!shown.length && <p className="empty">No listings match.</p>}
      {shown.map(p => <div className="a-item" key={p.id}>
        <span className="a-swatch" style={{ background: `linear-gradient(150deg, ${p.colors.join(",")})` }} />
        <div><b>{p.brand} {p.name}</b><small>{p.condition} - {p.category}</small></div>
        <b>{money(p.price)}</b>
        <button aria-label="Edit" onClick={() => { setEdit(p); window.scrollTo(0, 0); }}><Pencil size={16} /></button>
        <button aria-label="Delete" className="a-danger" onClick={() => remove(p)}><Trash2 size={16} /></button>
      </div>)}
    </Card>
  </>;
}

const Customers = () => <Card>{allCustomers().map(c =>
  <div className="a-item" key={c.email}><Dot text={c.name} /><div><b>{c.name}</b><small>{c.email}</small></div>
    <Link className="btn" to={chatLink(c.email)}>Chat</Link></div>)}</Card>;

import { ListingsPage } from "./ListingsPage";

import { PrizesAdmin } from "./Prizes";
import { Gift } from "lucide-react";

import { ExchangeAdmin } from "./Exchange";
import { Repeat } from "lucide-react";

export default function AdminApp({ user, logout }) {
  const menu = [["/admin", "Dashboard", LayoutDashboard], ["/admin/listings", "Listings", Package],
    ["/admin/deals", "Deals", Gift], ["/admin/prizes", "Prizes", Gift], ["/admin/exchanges", "Exchanges", Repeat], ["/admin/repairs", "Repairs", Wrench], ["/chats", "Messages", MessageCircle], ["/admin/users", "Users", Users], ["/admin/analytics", "Analytics", BarChart3]];
  const { pathname } = useLocation();
  const title = menu.find(m => m[0] === pathname)?.[1] || "Messages";
  return <div className="a-shell">
    <nav className="a-side">
      <strong><img className="mark" src="/logo.png" alt="" />Yawkal <em>Mobile</em></strong>
      {menu.map(([to, label, Icon]) => <NavLink key={to} to={to} end><Icon size={19} /><span>{label}</span></NavLink>)}
      <button onClick={logout}><LogOut size={19} /><span>Sign out</span></button>
    </nav>
    <div className="a-main">
      <header className="a-top">{pathname === "/chat" ? <Link className="btn" to="/chats">Back to chats</Link> : <h1>{title}</h1>}<div style={{ display: "flex", gap: 10 }}><LangButton /><Dot text={user.name} /></div></header>
      <Routes>
        <Route path="/admin" element={<DashboardPage />} />
        <Route path="/admin/listings" element={<ListingsPage />} />
        <Route path="/admin/users" element={<UsersPage />} />
        <Route path="/admin/analytics" element={<Analytics />} />
        <Route path="/chats" element={<Chats user={user} />} />
        <Route path="/chat" element={<Chat user={user} />} />
        <Route path="/admin/prizes" element={<PrizesAdmin />} />
        <Route path="/admin/deals" element={<DealsAdmin />} />
        <Route path="/admin/exchanges" element={<ExchangeAdmin />} />
        <Route path="/admin/repairs" element={<RepairsAdmin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  </div>;
}
import "./admin-ui.css";

import "./admin-theme.css";
