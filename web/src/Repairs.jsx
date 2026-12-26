import { Link } from "react-router-dom";
import { Wrench } from "lucide-react";
import { money } from "../../core/logic";
import { useRepairs } from "./dataApi";
import "./quality.css";

const statuses = ["Requested", "Confirmed", "In progress", "Ready", "Done", "Rejected"];
const Card = ({ r, children }) => <article className="q-card">
  <header><b>{r.device}</b><span className={"q-tag " + r.status.split(" ")[0]}>{r.status}</span></header>
  <span>{r.problem}</span>{r.details && <small>{r.details}</small>}<small>Visit: {r.visit_date}</small>
  {r.quote != null && <b>Price: {money(r.quote)}</b>}{r.note && <p>Store: {r.note}</p>}{children}
</article>;

export function RepairPromo() {
  return <Link className="q-promo" to="/repairs"><Wrench size={22} /><div><b>Phone repair</b><small>Book a visit and follow its progress</small></div></Link>;
}

export function Repairs() {
  const { list, book, update } = useRepairs();
  const today = new Date().toLocaleDateString("en-CA");
  const submit = async e => {
    e.preventDefault();
    const form = e.target;
    if (await book(Object.fromEntries(new FormData(form)))) form.reset();
  };
  return <div className="q-page">
    <h2>Book a repair</h2>
    <form className="q-card q-form" onSubmit={submit}>
      <label>Phone model<input name="device" required maxLength="80" placeholder="Samsung A15" /></label>
      <label>Problem<select name="problem" required defaultValue=""><option value="" disabled>Select</option>
        {["Broken screen", "Battery", "Charging port", "Camera", "Software", "Water damage", "Other"].map(o => <option key={o}>{o}</option>)}</select></label>
      <label>Your phone number<input name="phone" type="tel" required placeholder="0912345678" /></label>
      <label>Visit date<input name="date" type="date" min={today} required /></label>
      <label className="q-wide">Details (optional)<textarea name="details" rows="3" maxLength="500" /></label>
      <button className="btn q-wide">Send booking</button>
    </form>
    <h2>My bookings</h2>
    {!list.length && <p className="empty">No bookings yet.</p>}
    <div className="q-grid">{list.map(r => <Card key={r.id} r={r}>
      {r.status === "Requested" && <button onClick={() => window.confirm("Cancel this booking?") && update(r.id, {})}>Cancel booking</button>}
    </Card>)}</div>
  </div>;
}

export function RepairsAdmin() {
  const { list, update } = useRepairs();
  const submit = (e, id) => { e.preventDefault(); update(id, Object.fromEntries(new FormData(e.target))); };
  return <div className="q-page">
    {!list.length && <p className="empty">No repair bookings yet.</p>}
    <div className="q-grid">{list.map(r => <Card key={r.id} r={r}>
      <small>{r.name} - <a href={"tel:" + r.phone}>{r.phone}</a></small>
      {r.status !== "Cancelled" && <form className="q-reply" key={r.status + r.quote + r.note} onSubmit={e => submit(e, r.id)}>
        <label>Status<select name="status" defaultValue={r.status}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
        <label>Price (ETB)<input name="quote" type="number" min="0" max="1000000" defaultValue={r.quote ?? ""} /></label>
        <label>Note to customer<input name="note" maxLength="300" defaultValue={r.note} /></label>
        <button className="btn">Update</button>
      </form>}
    </Card>)}</div>
  </div>;
}
