import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { products } from "../../core/data";
import { money } from "../../core/logic";
import { shrinkImage } from "./chatStore";
import "./exchange.css";
import { dealPrice } from "./Deals";

const load = () => { try { return JSON.parse(localStorage.getItem("exchanges")) || []; } catch { return []; } };

function useExchanges() {
  const [list, setList] = useState(load);
  const [error, setError] = useState("");
  useEffect(() => {
    const sync = () => setList(load());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const save = next => {
    try { localStorage.setItem("exchanges", JSON.stringify(next)); setList(next); setError(""); return true; }
    catch { setError("Browser storage is full. Try a smaller photo."); return false; }
  };
  const update = (id, changes) => save(load().map(x => x.id === id ? { ...x, ...changes } : x));
  return { list, save, update, error };
}

const kind = (price, value) => price > value ? "Upgrade" : price < value ? "Downgrade" : "Even swap";
const settle = (type, amount) => type === "Upgrade" ? "Customer pays " + money(amount)
  : type === "Downgrade" ? "Store pays customer " + money(amount) : "No money to add";

function Summary({ x, children }) {
  return <article className="ex-card">
    <header><b>{x.wanted}</b><span className={"ex-tag " + x.status.replace(" ", "-")}>{x.status}</span></header>
    <small>{money(x.price)} - requested {new Date(x.id * 1).toLocaleDateString()}</small>
    <div className="ex-phone">{x.photo && <img src={x.photo} alt="Customer phone" />}
      <div><b>{x.brand} {x.model}</b><small>{x.ram} RAM - {x.storage} - {x.condition}</small>
        {x.battery && <small>Battery health: {x.battery}%</small>}{x.notes && <small>{x.notes}</small>}</div></div>
    {x.type && <p className="ex-offer">{x.type}: <b>{settle(x.type, x.amount)}</b><br />Your phone valued at {money(x.value)}</p>}
    {x.reply && <p>Store: {x.reply}</p>}
    {children}
  </article>;
}

export function MyExchanges({ user }) {
  const { list, save, update, error } = useExchanges();
  const [params, setParams] = useSearchParams();
  const wanted = products.find(p => p.id === params.get("product") && p.category === "phone" && p.exchange !== "no");
  const mine = list.filter(x => x.email === user.email);
  const open = wanted && mine.some(x => x.productId === wanted.id && ["Pending", "Offer sent", "Accepted"].includes(x.status));

  const submit = async e => {
    e.preventDefault();
    const form = new FormData(e.target);
    const file = form.get("photo");
    let photo = "";
    try { if (file?.size) photo = await shrinkImage(file, 500); } catch {}
    const d = Object.fromEntries(form);
    const ok = save([{ ...d, photo, id: String(Date.now()), email: user.email, name: user.name, productId: wanted.id,
      wanted: wanted.brand + " " + wanted.name, price: dealPrice(wanted), status: "Pending" }, ...load()]);
    if (ok) setParams({});
  };
  const pick = (name, label, options) => <label>{label}<select name={name} required>
    <option value="">Select</option>{options.map(o => <option key={o}>{o}</option>)}</select></label>;

  return <div className="ex">
    <h2>My exchanges</h2>
    {error && <p className="ex-error">{error}</p>}
    {wanted && !open && <form className="ex-card ex-form" onSubmit={submit}>
      <h3 className="ex-wide">Exchange for {wanted.brand} {wanted.name} ({money(dealPrice(wanted))})</h3>
      <label>Your phone brand<input name="brand" required /></label>
      <label>Model<input name="model" required /></label>
      {pick("ram", "RAM", ["2 GB", "3 GB", "4 GB", "6 GB", "8 GB", "12 GB", "16 GB"])}
      {pick("storage", "Storage", ["32 GB", "64 GB", "128 GB", "256 GB", "512 GB", "1 TB"])}
      {pick("condition", "Condition", ["Like new", "Good", "Fair", "Damaged"])}
      <label>Battery health % (optional)<input name="battery" type="number" min="1" max="100" /></label>
      <label className="ex-wide">Photo of your phone<input name="photo" type="file" accept="image/*" /></label>
      <label className="ex-wide">Notes (scratches, repairs)<textarea name="notes" rows="2" /></label>
      <button className="btn ex-wide">Send request</button>
    </form>}
    {open && <p className="ex-empty">You already have an open request for this product.</p>}
    {!mine.length && !wanted && <p className="ex-empty">No requests yet. Open a product that allows exchange.</p>}
    <div className="ex-grid">{mine.map(x => <Summary key={x.id} x={x}>
      {x.status === "Offer sent" && <div className="ex-actions">
        <button className="btn" onClick={() => update(x.id, { status: "Accepted" })}>Accept offer</button>
        <button onClick={() => update(x.id, { status: "Declined" })}>Decline</button></div>}
      {x.status === "Pending" && <button onClick={() => window.confirm("Cancel this request?") && update(x.id, { status: "Cancelled" })}>Cancel request</button>}
      {x.status === "Accepted" && <p>Bring your phone to the store so it can be checked.</p>}
    </Summary>)}</div>
  </div>;
}

function Respond({ x, update }) {
  const [value, setValue] = useState(x.value ?? "");
  const [custom, setCustom] = useState(x.amount ?? null);
  const type = value === "" ? null : kind(x.price, Number(value));
  const suggested = value === "" ? 0 : Math.abs(x.price - Number(value));
  const amount = type === "Even swap" ? 0 : custom ?? suggested;
  const send = e => {
    e.preventDefault();
    update(x.id, { value: Number(value), type, amount: Number(amount), reply: e.target.reply.value.trim(), status: "Offer sent" });
  };
  return <form className="ex-respond" onSubmit={send}>
    <label>Value of customer's phone (ETB)<input type="number" min="0" required value={value}
      onChange={e => { setValue(e.target.value); setCustom(null); }} /></label>
    {type && type !== "Even swap" && <label>{type === "Upgrade" ? "Customer pays (ETB)" : "Store pays customer (ETB)"}
      <input type="number" min="0" required value={amount} onChange={e => setCustom(e.target.value)} /></label>}
    {type && <p className="ex-offer">{type}: <b>{settle(type, Number(amount))}</b></p>}
    <label>Message to customer<input name="reply" defaultValue={x.reply} /></label>
    <div className="ex-actions"><button className="btn">Send offer</button>
      <button type="button" onClick={e => update(x.id, { status: "Rejected", type: null, reply: e.target.form.reply.value.trim() })}>Reject</button></div>
  </form>;
}

export function ExchangeAdmin() {
  const { list, update, error } = useExchanges();
  const [filter, setFilter] = useState("All");
  const shown = list.filter(x => filter === "All" || x.status === filter);
  return <div className="ex">
    <div className="ex-filters">{["All", "Pending", "Offer sent", "Accepted", "Completed", "Declined", "Rejected"].map(f =>
      <button key={f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{f}</button>)}</div>
    {error && <p className="ex-error">{error}</p>}
    {!shown.length && <p className="ex-empty">No exchange requests here.</p>}
    <div className="ex-grid">{shown.map(x => <Summary key={x.id} x={x}>
      <small>Customer: {x.name} ({x.email})</small>
      {(x.status === "Pending" || x.status === "Offer sent") && <Respond x={x} update={update} />}
      {x.status === "Accepted" && <button className="btn" onClick={() => window.confirm("Phone checked and exchange done?") && update(x.id, { status: "Completed" })}>Mark completed</button>}
    </Summary>)}</div>
  </div>;
}