import { Link } from "react-router-dom";
import { Package, Users, MessageCircle, Repeat, Plus, Tag, Gift } from "lucide-react";
import { products } from "../../core/data";
import { money } from "../../core/logic";
import { allCustomers } from "./auth";
import { useChats, preview, shortTime } from "./chatStore";
import { useExchanges } from "./dataApi";
import "./dash.css";

export default function DashboardPage() {
  const waiting = Object.entries(useChats()).filter(([, t]) => t.messages.at(-1)?.from === "customer");
  const pending = useExchanges().list.filter(x => x.status === "Pending");
  const brands = Object.entries(products.reduce((a, p) => ({ ...a, [p.brand]: (a[p.brand] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const phones = products.filter(p => p.category === "phone").length;
  const stats = [["Listings", products.length, phones + " phones, " + (products.length - phones) + " accessories", Package, "/admin/listings"],
    ["Customers", allCustomers().length, "registered", Users, "/admin/users"],
    ["Awaiting reply", waiting.length, "conversations", MessageCircle, "/chats"],
    ["Exchange requests", pending.length, "pending", Repeat, "/admin/exchanges"]];
  const actions = [["Add listing", "/admin/listings", Plus], ["Create deal", "/admin/deals", Tag], ["Run a prize draw", "/admin/prizes", Gift]];
  return <div className="db">
    <section className="db-hero">
      <div><small>Total listed value</small><b>{money(products.reduce((s, p) => s + p.price, 0))}</b></div>
      <div className="db-actions">{actions.map(([label, to, Icon]) => <Link key={to} to={to}><Icon size={16} /> {label}</Link>)}</div>
    </section>
    <div className="db-stats">{stats.map(([label, value, note, Icon, to]) =>
      <Link className="a-card" key={label} to={to}><i><Icon size={18} /></i><b>{value}</b><span>{label}</span><small>{note}</small></Link>)}</div>
    <div className="db-cols">
      <section className="a-card"><h3>Needs a reply</h3>
        {!waiting.length && <p className="empty">You are all caught up.</p>}
        {waiting.slice(0, 6).map(([email, t]) => <Link className="db-row" key={email} to={"/chat?user=" + encodeURIComponent(email)}>
          <i>{t.name?.[0]}</i><div><b>{t.name}</b><small>{preview(t.messages.at(-1))}</small></div><small>{shortTime(t.messages.at(-1).at)}</small></Link>)}
      </section>
      <section className="a-card"><h3>Listings by brand</h3>
        {brands.map(([brand, n]) => <div className="db-bar" key={brand}><span>{brand}</span>
          <i><u style={{ width: n / brands[0][1] * 100 + "%" }} /></i><b>{n}</b></div>)}
      </section>
    </div>
  </div>;
}
