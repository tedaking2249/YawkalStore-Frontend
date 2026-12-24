import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Send, ArrowLeft } from "lucide-react";

// DEMO ONLY: messages stay in this browser.
const load = () => { try { return JSON.parse(localStorage.getItem("chats")) || {}; } catch { return {}; } };

export function Chat({ user }) {
  const admin = user.role === "admin";
  const [params] = useSearchParams();
  const about = params.get("about");
  const [chats, setChats] = useState(load);
  const [active, setActive] = useState(admin ? params.get("user") : user.email);
  const [text, setText] = useState(!admin && about ? `Hello, is the ${about} still available?` : "");
  const end = useRef(null);
  const messages = chats[active]?.messages || [];

  useEffect(() => {
    const sync = () => setChats(load());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages.length, active]);

  const send = e => {
    e.preventDefault();
    if (!text.trim()) return;
    const all = load();
    const thread = all[active] || { name: user.name, messages: [] };
    thread.messages.push({ from: user.role, text: text.trim(), at: Date.now() });
    all[active] = thread;
    localStorage.setItem("chats", JSON.stringify(all));
    setChats(all); setText("");
  };
  const list = Object.entries(chats).sort((a, b) => b[1].messages.at(-1).at - a[1].messages.at(-1).at);

  return <div className={`chat ${admin ? "admin" : ""} ${active ? "opened" : ""}`}>
    {admin && <aside className="threads">
      <h3><Link className="chat-exit" to="/" aria-label="Back to store"><ArrowLeft size={20} /></Link> Inbox</h3>
      {!list.length && <p className="empty">No messages yet.</p>}
      {list.map(([email, t]) =>
        <button key={email} className={email === active ? "on" : ""} onClick={() => setActive(email)}>
          <b>{t.name}</b><small>{t.messages.at(-1).text}</small>
        </button>)}
    </aside>}
    <section>
      <div className="chat-head">
        {!admin && <Link className="chat-exit" to="/" aria-label="Back to store"><ArrowLeft size={20} /></Link>}
        {admin && <button className="back" onClick={() => setActive(null)} aria-label="Back"><ArrowLeft size={18} /></button>}
        <b>{admin ? chats[active]?.name || "Select a conversation" : "Store Admin"}</b>
      </div>
      <div className="msgs">
        {active && !messages.length && <p className="empty">Say hello to start the conversation.</p>}
        {messages.map((m, i) =>
          <div key={i} className={`msg ${m.from === user.role ? "mine" : ""}`}>{m.text}
            <time>{new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
          </div>)}
        <div ref={end} />
      </div>
      {active && <form onSubmit={send}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message" />
        <button className="btn" aria-label="Send"><Send size={18} /></button>
      </form>}
    </section>
  </div>;
}