import { Chat } from "./Chat";
import { useState } from "react";
import { Link } from "react-router-dom";
import { STORE_NAME, useChats, unread, preview, shortTime } from "./chatStore";
import "./chat.css";

function ChatList({ user }) {
  const admin = user.role === "admin";
  const chats = useChats();
  const [q, setQ] = useState("");

  const list = Object.entries(chats)
    .filter(([email]) => admin || email === user.email)
    .map(([email, t]) => ({ email, name: admin ? t.name : STORE_NAME, last: t.messages.at(-1), count: unread(t, user.role) }))
    .filter(c => `${c.name} ${preview(c.last)}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.last.at - a.last.at);

  return <div className="chats">
    <h2>All chats</h2>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name or last message" aria-label="Search chats" />
    {!list.length && <p className="empty">No chats found. {!admin && <Link to="/chat"><b>Message the store</b></Link>}</p>}
    {list.map(c =>
      <Link className="c-thread" key={c.email} to={admin ? "/chat?user=" + encodeURIComponent(c.email) : "/chat"}>
        <span className="c-avatar" aria-hidden="true">{c.name[0]}</span>
        <span><b>{c.name}</b><small>{c.last.from === user.role && "You: "}{preview(c.last)}</small></span>
        <span className="c-meta"><small>{shortTime(c.last.at)}</small>{c.count > 0 && <i>{c.count}</i>}</span>
      </Link>)}
  </div>;
}


// Admin gets the side-by-side chat. Customers keep the simple list.
export function Chats(props) {
  return props.user?.role === "admin" ? <Chat {...props} /> : <ChatList {...props} />;
}
