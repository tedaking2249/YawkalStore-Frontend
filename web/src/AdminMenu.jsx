import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, Inbox, MessageCircle, Users, LogOut, Plus } from "lucide-react";
import { useChats } from "./chatStore";
import { useExchanges, useRepairs } from "./dataApi";
import { LangButton } from "./i18n";
import "./admin-menu.css";

const sections = [
  ["Home", LayoutDashboard, [["/admin", "Overview"], ["/admin/analytics", "Reports"]]],
  ["Products", Package, [["/admin/listings", "Listings"], ["/admin/deals", "Deals"]]],
  ["Requests", Inbox, [["/admin/exchanges", "Exchanges"], ["/admin/repairs", "Repairs"]]],
  ["Messages", MessageCircle, [["/chats", "Chats"], ["/chat"]]],
  ["Customers", Users, [["/admin/users", "Users"], ["/admin/prizes", "Prizes"]]]
];
const find = path => sections.find(s => s[2].some(t => t[0] === path)) || sections[0];

// How many things are waiting for the store, per page
function useWaiting() {
  const chats = useChats(), exchanges = useExchanges().list, repairs = useRepairs().list;
  return {
    "/chats": Object.values(chats).filter(t => t.messages.at(-1)?.from === "customer").length,
    "/admin/exchanges": exchanges.filter(x => x.status === "Pending").length,
    "/admin/repairs": repairs.filter(r => r.status === "Requested").length
  };
}
const Badge = ({ n }) => n > 0 ? <i className="am-badge">{n}</i> : null;

export function AdminMenu({ logout }) {
  const current = find(useLocation().pathname), waiting = useWaiting();
  return <nav className="a-side am-side">
    <strong><img className="mark" src="/logo.png" alt="" />Yawkal <em>Mobile</em></strong>
    {sections.map(([name, Icon, tabs]) => {
      const count = tabs.reduce((sum, t) => sum + (waiting[t[0]] || 0), 0);
      // Requests opens on whichever tab has work waiting
      const to = (tabs.find(t => waiting[t[0]] > 0) || tabs[0])[0];
      return <Link key={name} to={to} className={current[0] === name ? "active" : ""}>
        <Icon size={20} /><span>{name}</span><Badge n={count} /></Link>;
    })}
    <button onClick={logout}><LogOut size={19} /><span>Sign out</span></button>
  </nav>;
}

export function AdminTop({ user, logout }) {
  const { pathname } = useLocation(), waiting = useWaiting();
  const [open, setOpen] = useState("");
  useEffect(() => setOpen(""), [pathname]);
  const [name, , tabs] = find(pathname);
  if (pathname === "/chat") return <header className="a-top"><Link className="btn" to="/chats">Back to chats</Link></header>;
  const toggle = key => setOpen(open === key ? "" : key);
  return <>
    <header className="a-top">
      <h1>{name}</h1>
      <div className="am-tools">
        <div className="am-drop">
          <button className="btn" onClick={() => toggle("add")} aria-expanded={open === "add"}><Plus size={17} /> Add</button>
          {open === "add" && <div onClick={() => setOpen("")}>
            <Link to="/admin/listings?new=1">Listing</Link><Link to="/admin/deals">Deal</Link><Link to="/admin/prizes">Prize contest</Link>
          </div>}
        </div>
        <LangButton />
        <div className="am-drop">
          <button className="am-avatar" onClick={() => toggle("me")} aria-label="Account">{user.name?.[0]}</button>
          {open === "me" && <div><button onClick={logout}><LogOut size={16} /> Sign out</button></div>}
        </div>
      </div>
    </header>
    {tabs.length > 1 && tabs[1][1] && <nav className="am-tabs">{tabs.map(([to, label]) =>
      <NavLink key={to} to={to} end><span>{label}</span><Badge n={waiting[to]} /></NavLink>)}</nav>}
  </>;
}
