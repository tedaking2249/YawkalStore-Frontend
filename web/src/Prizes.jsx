import { useState } from "react";
import { Gift, Trophy, Calendar, Camera, Shuffle, Trash2 } from "lucide-react";
import { allCustomers } from "./auth";
import { shrinkImage } from "./chatStore";
import "./prizes.css";

const load = () => { try { return JSON.parse(localStorage.getItem("contests")) || []; } catch { return []; } };
const date = d => new Date(d + "T00:00").toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
const left = d => Math.round((new Date(d + "T00:00") - new Date().setHours(0, 0, 0, 0)) / 864e5);
const countdown = d => left(d) > 1 ? left(d) + " days left" : left(d) === 1 ? "Tomorrow" : left(d) === 0 ? "Today" : "Awaiting results";
const status = c => c.winner ? (c.photo ? "Completed" : "Needs photo") : left(c.date) > 0 ? "Upcoming" : "Needs winner";

export function Winners() {
  const all = load();
  const won = all.filter(c => c.winner).sort((a, b) => b.date.localeCompare(a.date));
  const soon = all.filter(c => !c.winner).sort((a, b) => a.date.localeCompare(b.date));
  const next = soon.find(c => left(c.date) >= 0);
  return <div className="pz">
    <section className="pz-hero">
      <Trophy size={52} />
      <div><h1>Prize draws</h1><p>{next ? `Next: ${next.prize}` : "New draws will be announced here."}</p></div>
      {next && <span>{countdown(next.date)}</span>}
    </section>
    <h2>Our winners</h2>
    {!won.length && <p className="pz-empty">No winners yet. Check back after the next draw.</p>}
    <div className="pz-grid">{won.map(c => <article className="pz-card" key={c.id}>
      <div className="pz-media">{c.photo ? <img src={c.photo} alt={"Prize handover to " + c.winner} /> : <Trophy size={54} />}
        <i><Trophy size={14} /> Winner</i></div>
      <div className="pz-body"><h3>{c.winner}</h3><b>{c.prize}</b><small>{c.title} - {date(c.date)}</small></div>
    </article>)}</div>
    {soon.length > 0 && <><h2>Upcoming draws</h2>
      <div className="pz-grid">{soon.map(c => <article className="pz-ticket" key={c.id}>
        <Gift size={30} />
        <div><h3>{c.prize}</h3><small>{c.title} - {date(c.date)}</small><span className="pz-tag">{countdown(c.date)}</span></div>
      </article>)}</div></>}
  </div>;
}

export function PrizesAdmin() {
  const [list, setList] = useState(load);
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const save = next => {
    try { localStorage.setItem("contests", JSON.stringify(next)); setList(next); setError(""); }
    catch { setError("Browser storage is full. Delete an old contest or use a smaller photo."); }
  };
  const update = (id, changes) => save(list.map(c => c.id === id ? { ...c, ...changes } : c));
  const add = e => {
    e.preventDefault();
    save([{ ...Object.fromEntries(new FormData(e.target)), id: String(Date.now()), winner: "", photo: "" }, ...list]);
    e.target.reset();
  };
  const draw = id => {
    const people = allCustomers();
    if (people.length) update(id, { winner: people[Math.floor(Math.random() * people.length)].name });
  };
  const upload = async (id, file) => {
    if (!file) return;
    try { update(id, { photo: await shrinkImage(file, 600) }); }
    catch { setError("That photo could not be read. Use a JPG or PNG."); }
  };
  const stats = [["Contests", list.length], ["Winners", list.filter(c => c.winner).length],
    ["Photos pending", list.filter(c => status(c) === "Needs photo").length]];
  const shown = list.filter(c => filter === "All" || status(c) === filter);
  return <div className="pz">
    <div className="pz-stats">{stats.map(([k, v]) => <div className="a-card" key={k}><small>{k}</small><h2>{v}</h2></div>)}</div>
    <section className="a-card"><h3>New contest</h3>
      <form className="a-form" onSubmit={add}>
        <label>Contest name<input name="title" placeholder="Holiday draw" required /></label>
        <label>Prize<input name="prize" placeholder="Wireless earbuds" required /></label>
        <label>Draw date<input name="date" type="date" required /></label>
        <button className="btn">Add contest</button>
      </form></section>
    <div className="pz-filters">{["All", "Upcoming", "Needs winner", "Needs photo", "Completed"].map(f =>
      <button key={f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{f}</button>)}</div>
    {error && <p className="a-danger" role="alert">{error}</p>}
    {!shown.length && <p className="pz-empty">No contests here yet.</p>}
    <datalist id="pz-people">{allCustomers().map(u => <option key={u.email} value={u.name} />)}</datalist>
    <div className="pz-grid">{shown.map(c => <section className="a-card pz-manage" key={c.id}>
      <header><span className={"pz-tag " + status(c).replace(" ", "-")}>{status(c)}</span>
        <button className="a-danger" aria-label="Delete contest" onClick={() => window.confirm("Delete this contest?") && save(list.filter(x => x.id !== c.id))}><Trash2 size={16} /></button></header>
      <div><h3>{c.prize}</h3><small>{c.title}</small><small><Calendar size={13} /> {date(c.date)}</small></div>
      <form onSubmit={e => { e.preventDefault(); update(c.id, { winner: e.target.winner.value.trim() }); }}>
        <input key={c.winner} name="winner" list="pz-people" defaultValue={c.winner} placeholder="Winner name" />
        <button className="btn">Save</button>
      </form>
      {!c.winner ? <button onClick={() => draw(c.id)}><Shuffle size={15} /> Random draw</button>
        : <label className="pz-drop">{c.photo ? <img src={c.photo} alt="Proof of handover" /> : <Camera size={26} />}
          <span>{c.photo ? "Change proof photo" : "Upload proof photo"}</span>
          <input type="file" accept="image/*" onChange={e => upload(c.id, e.target.files[0])} /></label>}
    </section>)}</div>
  </div>;
}