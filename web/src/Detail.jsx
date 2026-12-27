import Report from "./Report";
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Heart, Share2, Check, ArrowLeft, X, ZoomIn, MessagesSquare, MessageCircle, Phone, Repeat,
  MonitorSmartphone, Cpu, HardDrive, Camera, BatteryFull, Zap, Plug, Bluetooth, Tag } from "lucide-react";
import { products } from "../../core/data";
import { money } from "../../core/logic";
import { specsOf } from "../../core/specs";
import { similarTo } from "../../core/similar";
import { contact } from "../../core/contact";
import { Grid, Frame } from "./ui";
import { dealFor, dealPrice } from "./Deals";
import { ContactIcons } from "./Contact";
import "./detail.css";

const icons = { Processor: Cpu, "Rear camera": Camera, "Front camera": Camera, Display: MonitorSmartphone, RAM: Cpu, Storage: HardDrive, Camera, Battery: BatteryFull,
  Capacity: BatteryFull, Power: Zap, Port: Plug, Connection: Bluetooth };
function Stage({ p, children }) {
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    if (!zoom) return;
    const esc = e => e.key === "Escape" && setZoom(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [zoom]);
  // The device turns toward the mouse. Touch screens keep it still.
  const tilt = e => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ry", ((e.clientX - box.left) / box.width - .5) * 30 + "deg");
    e.currentTarget.style.setProperty("--rx", (.5 - (e.clientY - box.top) / box.height) * 20 + "deg");
  };
  const rest = e => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); };
  return <div className="pd-stage" onPointerMove={tilt} onPointerLeave={rest}>
    <div className="pd-art"><Frame p={p} big /></div>
    {children}
    {p.image && <button className="pd-zoom" onClick={() => setZoom(true)} aria-label="View full photo"><ZoomIn size={20} /></button>}
    {zoom && <div className="pd-viewer" role="dialog" aria-modal="true" onClick={() => setZoom(false)}>
      <img src={p.image} alt={p.name} />
      <button autoFocus aria-label="Close"><X size={22} /></button>
    </div>}
  </div>;
}

function Compare({ p }) {
  const others = similarTo(p, products, 3);
  const [id, setId] = useState(others[0]?.id);
  const other = others.find(x => x.id === id) || others[0];
  if (!other) return null;
  const mine = specsOf(p), theirs = specsOf(other);
  const keys = [...new Set([...Object.keys(mine), ...Object.keys(theirs)])];
  const gap = dealPrice(other) - dealPrice(p);
  return <section className="pd-compare">
    <h2>Compare</h2>
    <div className="pd-chips">{others.map(x =>
      <button key={x.id} className={x.id === other.id ? "on" : ""} aria-pressed={x.id === other.id} onClick={() => setId(x.id)}>{x.brand} {x.name}</button>)}</div>
    <div className="pd-table"><table>
      <thead><tr><td /><th>{p.name}</th><th><Link to={"/product/" + other.id}>{other.name}</Link></th></tr></thead>
      <tbody>
        <tr><th>Price</th><td>{money(dealPrice(p))}</td><td>{money(dealPrice(other))}</td></tr>
        <tr><th>Condition</th><td>{p.condition}</td><td>{other.condition}</td></tr>
        {keys.map(k => <tr key={k} className={mine[k] !== theirs[k] ? "differs" : ""}><th>{k}</th><td>{mine[k] || "-"}</td><td>{theirs[k] || "-"}</td></tr>)}
      </tbody>
    </table></div>
    {gap !== 0 && <p className="pd-gap"><span>{gap > 0 ? "The other one costs more by" : "The other one costs less by"}</span> <b>{money(Math.abs(gap))}</b></p>}
  </section>;
}

function Product({ p, favs, toggle }) {
  const [shared, setShared] = useState(false);
  const deal = dealFor(p), price = dealPrice(p), old = deal ? p.price : p.was;
  const specs = Object.entries(specsOf(p));
  const saved = favs.includes(p.id);
  const [tab, setTab] = useState("specs");
  const go = useNavigate();
  // A visitor who opened a shared link has no page to go back to.
  const back = () => window.history.state?.idx > 0 ? go(-1) : go(p.category === "phone" ? "/phones" : "/accessories");
  const share = async () => {
    const data = { title: p.name, text: p.name + " - " + money(price), url: "https://yawkal-mobile.vercel.app" + window.location.pathname };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(data.url);
      setShared(true); setTimeout(() => setShared(false), 2000);
    } catch { /* the visitor closed the share sheet */ }
  };
  return <div className="pd" data-tab={tab}>
    <div className="pd-top">
      <Stage p={p}>
        <button className="pd-float pd-back" onClick={back} aria-label="Back"><ArrowLeft size={20} /></button>
        <button className={"pd-float pd-heart" + (saved ? " on" : "")} aria-pressed={saved} onClick={() => toggle(p.id)} aria-label="Save"><Heart size={20} /></button>
        <button className="pd-float pd-link" onClick={share} aria-label="Share">{shared ? <Check size={20} /> : <Share2 size={20} />}</button>
      </Stage>
      <div className="pd-info">
        <div className="pd-tags"><span>{p.brand}</span><span>{p.condition}</span><span className="ok">Available</span></div>
        <h1>{p.name}</h1>
        <div className="pd-price">
          <strong>{money(price)}</strong>
          {p.sold && <b className="sold-note">Sold out</b>}
          {old > price && <><s>{money(old)}</s><span className="pd-save"><Tag size={14} /> <span>You save</span> <b>{money(old - price)}</b></span></>}
        </div>
        {deal && <p className="pd-deal"><span>Offer ends on</span> <b>{deal.end}</b></p>}
        <div className="pd-actions">
          <button className={"pd-wide" + (saved ? " on" : "")} aria-pressed={saved} onClick={() => toggle(p.id)}><Heart size={18} /> <span>{saved ? "Saved" : "Save"}</span></button>
          <button className="pd-wide" onClick={share}><Share2 size={18} /> <span>{shared ? "Link copied" : "Share"}</span></button>
          {p.category === "phone" && p.exchange !== "no" && !p.sold && <Link to={"/exchange?product=" + p.id}><Repeat size={18} /> <span>Request exchange</span></Link>}
        </div>
        <div className="pd-tabs">{[["specs", "Specs"], ["compare", "Compare"]].map(([key, label]) =>
          <button key={key} className={tab === key ? "on" : ""} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}</div>
        {p.description && <p className="pd-desc">{p.description}</p>}
        {specs.length > 0 && <dl className="pd-specs">{specs.map(([k, v]) => {
          const Icon = icons[k] || Tag;
          return <div key={k}><Icon size={20} /><dt>{k}</dt><dd>{v}</dd></div>;
        })}</dl>}
        <div className="pd-contact">
          <Link className="pd-chat" to={"/chat?about=" + encodeURIComponent(p.name)}><MessagesSquare size={18} /> <span>Chat with store</span></Link>
          <ContactIcons />
        </div>
      </div>
    </div>
    <Report p={p} />
    <Compare p={p} />
    <h2 className="pd-more">Similar</h2>
    <Grid items={similarTo(p, products)} favs={favs} toggle={toggle} />
    <div className="pd-bar">
      <a className="pd-round" href={contact.tel} aria-label="Call the store"><Phone size={20} /></a>
      <a className="pd-round pd-wa" href={contact.whatsapp} target="_blank" rel="noreferrer" aria-label="Open WhatsApp"><MessageCircle size={20} /></a>
      <Link className="pd-main" to={"/chat?about=" + encodeURIComponent(p.name)}><MessagesSquare size={19} /> <span>Chat with store</span></Link>
    </div>
  </div>;
}

export function Detail(props) {
  const { id } = useParams();
  const p = products.find(x => x.id === id);
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  // key: tab and comparison reset on each product
  return p ? <Product key={p.id} p={p} {...props} /> : <p className="empty">Listing not found.</p>;
}
