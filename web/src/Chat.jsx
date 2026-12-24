import { ContactIcons } from "./Contact";
import { t as tr } from "./i18n";
import { useState, useEffect, useRef, Fragment } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Send, Phone, Smile, ImagePlus, Search, Check, CheckCheck, ChevronDown, X, MessageCircle } from "lucide-react";
import { products } from "../../core/data";
import { money } from "../../core/logic";
import {
  STORE_NAME, useChats, sendMessage, markRead, unread, preview, clock, dayLabel, shortTime, shrinkImage
} from "./chatStore";
import { allCustomers } from "./auth";
import "./chat.css";

const EMOJI = ["😀", "😊", "😂", "😍", "🤔", "👍", "🙏", "👌", "🔥", "🎉", "❤️", "📱", "🎧", "🔋", "💰", "📍"];
const QUICK = {
  customer: ["Is it still available?", "What is the last price?", "Where is your store?", "Do you deliver?"],
  admin: ["Yes, it is available.", "Please share your phone number.", "You can visit us today.", "Thank you!"]
};

// Keeps the chat inside the visible area when the phone keyboard opens.
function useVisibleHeight(ref) {
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const fit = () => {
      if (!ref.current) return;
      const box = ref.current, msgs = box.querySelector(".c-msgs");
      const atEnd = msgs && msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 80;
      const force = window.innerWidth <= 760 && box.classList.contains("opened") ? "important" : "";
      box.style.setProperty("height", view.height + "px", force);
      box.style.setProperty("top", view.offsetTop + "px", force);
      if (atEnd) msgs.scrollTop = msgs.scrollHeight;
      
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => { view.removeEventListener("resize", fit); view.removeEventListener("scroll", fit); };
  }, []);
}

const Avatar = ({ name }) => <span className="c-avatar" aria-hidden="true">{name?.[0] || "?"}</span>;

function ProductCard({ product }) {
  return <Link className="c-product" to={`/product/${product.id}`}>
    <span className="c-swatch" style={{ background: `linear-gradient(150deg, ${product.colors.join(",")})` }} />
    <span><b>{product.name}</b><small>{money(product.price)}</small></span>
  </Link>;
}

// Every customer appears in the admin list, with or without messages.
function withAllCustomers(chats) {
  const all = {};
  allCustomers().forEach(c => { all[c.email] = { name: c.name, messages: [] }; });
  return { ...all, ...chats };
}

function CustomerChat({ user }) {
  const admin = user.role === "admin";
  const [params] = useSearchParams();
  const chats = useChats();
  const [active, setActive] = useState(admin ? params.get("user") : user.email);
  const about = !admin && products.find(p => p.name === params.get("about"));
  const [product, setProduct] = useState(about || null);
  const [text, setText] = useState(about ? `Hello, is the ${about.name} still available?` : "");
  const [query, setQuery] = useState("");
  const [emoji, setEmoji] = useState(false);
  const [error, setError] = useState("");
  const [away, setAway] = useState(false);
  const root = useRef(null), list = useRef(null), input = useRef(null);

  const thread = chats[active];
  const messages = thread?.messages || [];
  const customer = admin ? allCustomers().find(c => c.email === active) : null;
  const title = admin ? thread?.name || customer?.name : STORE_NAME;
  const seenAt = thread?.read?.[admin ? "customer" : "admin"] || 0;
  const seller = { phone: "+251946366666", telegram: "https://t.me/madot1234" };

  useVisibleHeight(root);

  const toBottom = () => { if (list.current) list.current.scrollTop = list.current.scrollHeight; };
  useEffect(() => { toBottom(); setAway(false); }, [active, messages.length]);
  useEffect(() => {
    const read = () => { if (active && !document.hidden) markRead(active, user.role); };
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [active, messages.length]);
  // Grow the message box with its content.
  useEffect(() => {
    const box = input.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = Math.min(box.scrollHeight + 2, 140) + "px";
  }, [text, active]);

  const go = useNavigate();
  const open = email => go(email ? "/chat?user=" + encodeURIComponent(email) : "/chats");

  const deliver = content => {
    const ok = sendMessage(active, user, content, customer?.name);
    setError(ok ? "" : "This browser's storage is full, so the message was not sent.");
    return ok;
  };

  const send = e => {
    e?.preventDefault();
    if (!text.trim()) return;
    const content = { text: text.trim() };
    if (product) content.product = { id: product.id, name: product.name, price: product.price, colors: product.colors };
    if (deliver(content)) { setText(""); setProduct(null); setEmoji(false); }
    input.current?.focus();
  };

  const sendPhoto = async e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try { deliver({ image: await shrinkImage(file) }); }
    catch { setError("That file could not be read. Choose a JPG or PNG photo."); }
  };

  // Enter sends on desktop. On touch screens Enter adds a new line.
  const keyDown = e => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (e.key === "Enter" && !e.shiftKey && !touch && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
  };

  // Like the customer side, the admin lands straight in a conversation (desktop).
  useEffect(() => {
    if (!admin || active || window.innerWidth <= 760) return;
    const latest = Object.entries(chats).sort((a, b) => b[1].messages.at(-1).at - a[1].messages.at(-1).at)[0];
    if (latest) setActive(latest[0]);
  }, [chats]);

  const threads = Object.entries(withAllCustomers(chats))
    .filter(([, t]) => t.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (b[1].messages.at(-1)?.at || 0) - (a[1].messages.at(-1)?.at || 0));

  return <div ref={root} className={`chat ${active ? "opened" : ""} ${admin ? "is-admin" : ""}`}>
    <div className="c-side">
      <div className="c-side-head">
        <Link className="c-icon" to="/" aria-label="Back to store"><ArrowLeft size={20} /></Link>
        <h2>{admin ? "Inbox" : "Messages"}</h2>
      </div>
      {admin ? <>
        <label className="c-search"><Search size={16} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search customers" aria-label="Search customers" />
        </label>
        <div className="c-threads">
          {!threads.length && <p className="empty">{query ? "No customer matches." : "No messages yet."}</p>}
          {threads.map(([email, t]) => {
            const last = t.messages.at(-1), count = unread(t, "admin");
            return <button key={email} className={`c-thread ${email === active ? "on" : ""}`} onClick={() => open(email)}>
              <Avatar name={t.name} />
              <span><b>{t.name}</b><small>{last?.from === "admin" && "You: "}{last ? preview(last) : "No messages yet"}</small></span>
              <span className="c-meta"><small>{last ? shortTime(last.at) : ""}</small>{count > 0 && <i>{count}</i>}</span>
            </button>;
          })}
        </div>
      </> : <div className="c-contact">
        <Avatar name={STORE_NAME} />
        <b>{STORE_NAME}</b>
        <p>Ask about price, condition or delivery.</p>
        <ContactIcons />
      </div>}
    </div>

    <section className="c-main">
      {!active || (admin && !thread && !customer) ? <div className="c-blank">
        <MessageCircle size={44} /><p>Select a conversation to reply.</p>
        <button className="c-back btn" onClick={() => open(null)}>Back to inbox</button>
      </div> : <>
        <div className="c-head">
          {admin
            ? <button className="c-icon c-back" onClick={() => open(null)} aria-label="Back to inbox"><ArrowLeft size={20} /></button>
            : <Link className="c-icon c-back" to="/chats" aria-label="Back to chats"><ArrowLeft size={20} /></Link>}
          <Avatar name={title} />
          <span className="c-title"><b>{title}</b><small>{admin ? active : "Official store chat"}</small></span>
          {!admin && <>
            <a className="c-icon" href={`tel:${seller?.phone}`} aria-label="Call the store"><Phone size={20} /></a>
            <a className="c-icon" href={seller?.telegram} target="_blank" rel="noreferrer" aria-label="Open Telegram"><Send size={20} /></a>
            <a className="c-icon" href="https://wa.me/251946366666" target="_blank" rel="noreferrer" aria-label="Open WhatsApp"><MessageCircle size={20} /></a>
          </>}
        </div>

        <div className="c-body">
          <div className="c-msgs" ref={list} aria-live="polite"
            onScroll={e => setAway(e.target.scrollHeight - e.target.scrollTop - e.target.clientHeight > 200)}>
            {!messages.length && <p className="c-hello">Say hello to start the conversation.</p>}
            {messages.map((m, i) => {
              const newDay = i === 0 || dayLabel(m.at) !== dayLabel(messages[i - 1].at);
              const grouped = !newDay && messages[i - 1].from === m.from;
              const mine = m.from === user.role;
              return <Fragment key={i}>
                {newDay && <div className="c-day">{dayLabel(m.at)}</div>}
                <div className={`c-msg ${mine ? "mine" : ""} ${grouped ? "grouped" : ""}`}>
                  {m.product && <ProductCard product={m.product} />}
                  {m.image && <a href={m.image} download="photo.jpg" title="Save photo"><img src={m.image} alt="Shared photo" onLoad={toBottom} /></a>}
                  {m.text && <span className="c-text">{m.text}</span>}
                  <time>{clock(m.at)}
                    {mine && (m.at <= seenAt ? <CheckCheck size={14} aria-label="Seen" /> : <Check size={14} aria-label="Sent" />)}
                  </time>
                </div>
              </Fragment>;
            })}
          </div>
          {away && <button className="c-down" onClick={toBottom} aria-label="Go to newest message"><ChevronDown size={20} /></button>}
        </div>

        <div className="c-compose">
          {error && <p className="c-error" role="alert">{error}</p>}
          {product && <div className="c-attach">
            <ProductCard product={product} />
            <button className="c-icon" onClick={() => setProduct(null)} aria-label="Remove product"><X size={18} /></button>
          </div>}
          {!text && <div className="c-quick">
            {QUICK[user.role]?.map(q => <button key={q} onClick={() => { setText(tr(q)); input.current?.focus(); }}>{q}</button>)}
          </div>}
          {emoji && <div className="c-emoji">
            {EMOJI.map(x => <button key={x} type="button" onClick={() => setText(t => t + x)}>{x}</button>)}
          </div>}
          <form onSubmit={send}>
            <button type="button" className="c-icon" onClick={() => setEmoji(v => !v)} aria-label="Emoji" aria-expanded={emoji}><Smile size={22} /></button>
            <label className="c-icon" aria-label="Send a photo"><ImagePlus size={22} />
              <input type="file" accept="image/*" onChange={sendPhoto} className="c-file" />
            </label>
            <textarea ref={input} rows={1} value={text} onChange={e => setText(e.target.value)} onKeyDown={keyDown}
              placeholder="Type a message" aria-label="Message" maxLength={1000} />
            <button className="c-send" disabled={!text.trim()} aria-label="Send"><Send size={20} /></button>
          </form>
        </div>
      </>}
    </section>
  </div>;
}


export function Chat(props) {
  return props.user?.role === "admin" ? <CustomerChat {...props} /> : <CustomerChat {...props} />;
}
