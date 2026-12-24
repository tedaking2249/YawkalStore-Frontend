import { useState } from "react";
import { Link } from "react-router-dom";
import { Activity, MessageCircle, Ban, CheckCircle2, Trash2, Clock, Search } from "lucide-react";
import { allCustomers } from "./auth";
import { read } from "./track";
import { useChats } from "./chatStore";
import "./users.css";

const when = at => at ? new Date(at).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Never";
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const names = { view: "Viewed", signin: "Signed in", contact: "Contacted via", load: "Loaded in (ms)", error: "Error" };

export function UsersPage() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [, setVersion] = useState(0);
  const chats = useChats();
  const events = read("events", []), blocked = read("blocked", []), registered = read("users", []);
  const refresh = () => setVersion(v => v + 1);
  const block = email => { save("blocked", blocked.includes(email) ? blocked.filter(e => e !== email) : [...blocked, email]); refresh(); };
  const remove = email => {
    if (!window.confirm("Delete this account?")) return;
    save("users", registered.filter(u => u.email !== email)); refresh();
  };
  const shown = allCustomers().filter(u => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));

  return <section className="us">
    <label className="us-search"><Search size={16} />
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search users" /></label>
    {shown.map(u => {
      const mine = events.filter(e => e.user === u.email).reverse();
      const sent = chats[u.email]?.messages.filter(m => m.from === "customer").length || 0;
      const off = blocked.includes(u.email);
      return <div key={u.email} className="us-item">
        <div className="us-row">
          <span className="us-avatar">{u.name[0]}</span>
          <div className="us-who"><b>{u.name}</b><small>{u.email}</small>{off && <em>(Blocked)</em>}</div>
          <span className="us-meta"><Clock size={14} /> <span>{when(mine[0]?.at)}</span></span>
          <span className="us-meta us-count"><MessageCircle size={14} /> {sent}</span>
          <div className="us-actions">
            <button title="Activity" aria-label="Activity" className={open === u.email ? "on" : ""} onClick={() => setOpen(open === u.email ? null : u.email)}><Activity size={16} /></button>
            <Link title="Chat" aria-label="Chat" to={"/chat?user=" + encodeURIComponent(u.email)}><MessageCircle size={16} /></Link>
            <button title={off ? "Unblock" : "Block"} aria-label={off ? "Unblock" : "Block"} onClick={() => block(u.email)}>{off ? <CheckCircle2 size={16} /> : <Ban size={16} />}</button>
            {registered.some(r => r.email === u.email) && <button title="Delete" aria-label="Delete" className="us-danger" onClick={() => remove(u.email)}><Trash2 size={16} /></button>}
          </div>
        </div>
        {open === u.email && <ul className="us-log">
          {!mine.length && <li>No activity yet.</li>}
          {mine.slice(0, 10).map((e, i) => <li key={i}><small>{when(e.at)}</small> <span>{names[e.type]}</span> {e.detail !== u.email && e.detail}</li>)}
        </ul>}
      </div>;
    })}
  </section>;
}