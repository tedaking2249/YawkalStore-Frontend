import { useState } from "react";
import { Routes, Route, NavLink, Link, Navigate } from "react-router-dom";
import { LayoutDashboard, Package, MessageCircle, Users, LogOut } from "lucide-react";
import { products } from "../../core/data";
import { money } from "../../core/logic";
import { persist, allCustomers } from "./auth";
import { Chat } from "./Chat";
import { Chats } from "./Chats";

const threads = () => { try { return Object.entries(JSON.parse(localStorage.getItem("chats")) || {}); } catch { return []; } };

function Dashboard() {
  const chats = threads();
  const waiting = chats.filter(([, t]) => t.messages.at(-1).from === "customer");
  const brands = Object.entries(products.reduce((a, p) => ({ ...a, [p.brand]: (a[p.brand] || 0) + 1 }), {}));
  const stats = [["Listings", products.length], ["Phones", products.filter(p => p.category === "phone").length],
    ["Accessories", products.filter(p => p.category === "accessory").length],
    ["Customers", allCustomers().length], ["Awaiting reply", waiting.length],
    ["Total listed value", money(products.reduce((s, p) => s + p.price, 0))]];
  return <>
    <h2>Dashboard</h2>
    <div className="stats">{stats.map(([k, v]) => <div key={k} className="card"><small>{k}</small><b>{v}</b></div>)}</div>
    <div className="cols">
      <div className="card"><h3>Listings by brand</h3>
        {brands.map(([b, n]) => <div className="meter" key={b}><span>{b}</span>
          <i><u style={{ width: `${n / products.length * 100}%` }} /></i>{n}</div>)}
      </div>
      <div className="card"><h3>Needs a reply</h3>
        {!waiting.length && <p className="empty">You are all caught up.</p>}
        {waiting.map(([email, t]) => <Link className="row" key={email} to={"/chat?user=" + encodeURIComponent(email)}>
          <span><b>{t.name}</b><br /><small>{t.messages.at(-1).text}</small></span></Link>)}
      </div>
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
  const input = (name, placeholder, type = "text") =>
    <input name={name} type={type} min="1" placeholder={placeholder} defaultValue={edit?.[name]} required />;
  return <>
    <h2>Listings</h2>
    <form className="card editor" key={edit?.id || "new"} onSubmit={save}>
      {input("brand", "Brand")}{input("name", "Model name")}{input("price", "Price (ETB)", "number")}
      <select name="category" defaultValue={edit?.category}><option value="phone">Phone</option><option value="accessory">Accessory</option></select>
      <select name="condition" defaultValue={edit?.condition}><option>New</option><option>Used</option></select>
      <button className="btn">{edit ? "Save changes" : "Add listing"}</button>
      {edit && <button type="button" onClick={() => setEdit(null)}>Cancel</button>}
    </form>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search listings" />
    {products.filter(p => `${p.brand} ${p.name}`.toLowerCase().includes(q.toLowerCase())).map(p =>
      <div className="row" key={p.id}>
        <span>{p.brand} {p.name} <small>{p.condition}</small></span><b>{money(p.price)}</b>
        <button onClick={() => { setEdit(p); window.scrollTo(0, 0); }}>Edit</button>
        <button onClick={() => remove(p)}>Delete</button>
      </div>)}
  </>;
}

const Customers = () => <><h2>Customers</h2>{allCustomers().map(c =>
  <div className="row" key={c.email}><span><b>{c.name}</b><br /><small>{c.email}</small></span>
    <Link to={"/chat?user=" + encodeURIComponent(c.email)}>Open chat</Link></div>)}</>;

export default function AdminApp({ user, logout }) {
  const menu = [["/admin", "Dashboard", LayoutDashboard], ["/admin/listings", "Listings", Package],
    ["/chats", "Messages", MessageCircle], ["/admin/customers", "Customers", Users]];
  return <div className="admin-shell">
    <nav className="side">
      <b className="brand">Store Admin</b>
      {menu.map(([to, label, Icon]) => <NavLink key={to} to={to} end><Icon size={20} /><span>{label}</span></NavLink>)}
      <button onClick={logout}><LogOut size={20} /><span>Sign out</span></button>
    </nav>
    <div className="admin-main">
      <Routes>
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/listings" element={<Listings />} />
        <Route path="/admin/customers" element={<Customers />} />
        <Route path="/chats" element={<Chats user={user} />} />
        <Route path="/chat" element={<Chat user={user} />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </div>
  </div>;
}