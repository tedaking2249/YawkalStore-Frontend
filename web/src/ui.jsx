import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Heart, Phone, Send, X } from "lucide-react";
import { money } from "../../core/logic";
import { specsOf } from "../../core/specs";

function Art({ p }) {
  if (p.image) return <img className="p-photo" src={p.image} alt={p.name} />;
  const bg = { background: `linear-gradient(150deg, ${p.colors[0]}, ${p.colors[1]})` };
  return <div className={p.category === "phone" ? "phone" : "gadget"}><div style={bg}>{p.brand}</div></div>;
}

function QuickView({ p, close }) {
  useEffect(() => {
    const esc = e => e.key === "Escape" && close();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  return createPortal(
    <div className="overlay" onClick={e => { e.stopPropagation(); close(); }}>
      <div className="modal" role="dialog" aria-label={p.name} onClick={e => e.stopPropagation()}>
        <button className="close" onClick={close} aria-label="Close"><X size={18} /></button>
        <div className="stage"><Art p={p} /></div>
        <small>{p.brand} - {p.condition}</small>
        <h2>{p.name}</h2>
        <strong>{money(p.price)}</strong>
        <table><tbody>{Object.entries(specsOf(p)).map(([k, v]) =>
          <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
        {p.exchange === "yes" && <Link className="btn ex-btn" to={"/exchange?product=" + p.id}>Request exchange</Link>}
        <div className="actions">
        <Link className="btn" to={"/chat?about=" + encodeURIComponent(p.name)}>Chat</Link> 
          <a className="btn" href={`tel:${p.seller.phone}`}><Phone size={16} /> Call</a>
          <a className="btn alt" href={p.seller.telegram} target="_blank" rel="noreferrer"><Send size={16} /> Telegram</a>
        </div>
      </div>
    </div>, document.body);
}

export function Frame({ p, big }) {
  const [open, setOpen] = useState(false);
  const show = e => { e.preventDefault(); e.stopPropagation(); setOpen(true); };
  return <>
    <div className={`stage click ${big ? "big" : ""}`} role="button" tabIndex={0} onClick={show}
      onKeyDown={e => e.key === "Enter" && show(e)}><Art p={p} /></div>
    {open && <QuickView p={p} close={() => setOpen(false)} />}
  </>;
}

export function Grid({ items, favs, toggle }) {
  if (!items.length) return <p className="empty">Nothing found. Try other filters.</p>;
  return <div className="grid">{items.map(p =>
    <article key={p.id}>
      <button className={`fav ${favs.includes(p.id) ? "on" : ""}`} onClick={() => toggle(p.id)}
        aria-label="Favorite"><Heart size={18} /></button>
      {p.was > 0 && <em>Sale</em>}
      <Link to={`/product/${p.id}`}>
        <Frame p={p} />
        <small>{p.brand} - {p.condition}</small>
        <h3>{p.name}</h3>
        <strong>{money(p.price)}</strong> {p.was > 0 && <s>{money(p.was)}</s>}
      </Link>
    </article>)}</div>;
}