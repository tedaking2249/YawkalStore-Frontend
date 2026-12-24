import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const load = () => { try { return JSON.parse(localStorage.getItem("chats")) || {}; } catch { return {}; } };

export function Chats({ user }) {
  const admin = user.role === "admin";
  const [chats, setChats] = useState(load);
  const [q, setQ] = useState("");
  useEffect(() => {
    const sync = () => setChats(load());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const list = Object.entries(chats)
    .filter(([email]) => admin || email === user.email)
    .map(([email, t]) => ({ email, name: admin ? t.name : "Store Admin", last: t.messages.at(-1) }))
    .filter(c => `${c.name} ${c.last.text}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.last.at - a.last.at);

  return <div className="chats">
    <h2>All chats</h2>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name or last message" />
    {!list.length && <p className="empty">No chats found. {!admin && <Link to="/chat"><b>Message the store</b></Link>}</p>}
    {list.map(c =>
      <Link className="row" key={c.email} to={admin ? "/chat?user=" + encodeURIComponent(c.email) : "/chat"}>
        <i className="avatar">{c.name[0]}</i>
        <span><b>{c.name}</b><small>{c.last.from === user.role ? "You: " : ""}{c.last.text}</small></span>
        <small>{new Date(c.last.at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</small>
      </Link>)}
  </div>;
}