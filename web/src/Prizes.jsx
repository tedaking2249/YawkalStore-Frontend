import { useContests } from "./dataApi";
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
  const [all] = useContests();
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
  const [list, save] = useContests();
  const [filter, setFilter] = useState("All");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const update = (id, changes) => save(list.map(c => c.id === id ? { ...c, ...changes } : c));
  const add = e => {
    e.preventDefault();
    save([{ ...Object.fromEntries(new FormData(e.target)), id: String(Date.now()), winner: "", photo: "" }, ...list]);
    setAdding(false); setFilter("All");
  };
  const draw = id => {
    const people = allCustomers();
    if (!people.length) return setError("There are no customers to draw from yet.");
    if (window.confirm("Draw a random winner now?")) update(id, { winner: people[Math.floor(Math.random() * people.length)].name });
  };
  const upload = async (id, file) => {
    if (!file) return;
    try { update(id, { photo: await shrinkImage(file, 600) }); setError(""); }
    catch { setError("That photo could not be read. Use a JPG or PNG."); }
  };
  const count = f => list.filter(c => f === "All" || status(c) === f).length;
  const shown = list.filter(c => filter === "All" || status(c) === filter);
  return <div className="pa">
    <div className="pa-top">
      <div><h2>Prize draws</h2><small>{list.length} contests, {list.filter(c => c.winner).length} winners</small></div>
      <button className="btn" onClick={() => setAdding(!adding)}>{adding ? "Close" : "+ New contest"}</button>
    </div>
    {adding && <form className="a-card pa-form" onSubmit={add}>
      <label>Contest name<input name="title" placeholder="Holiday draw" required /></label>
      <label>Prize<input name="prize" placeholder="Wireless earbuds" required /></label>
      <label>Draw date<input name="date" type="date" required /></label>
      <button className="btn">Add contest</button>
    </form>}
    <div className="pa-tabs">{["All", "Upcoming", "Needs winner", "Needs photo", "Completed"].map(f =>
      <button key={f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}><span>{f}</span> <b>{count(f)}</b></button>)}</div>
    {error && <p className="a-danger" role="alert">{error}</p>}
    {!shown.length && <div className="a-card pa-empty"><Gift size={36} /><p>No contests here yet.</p></div>}
    <datalist id="pz-people">{allCustomers().map(u => <option key={u.email} value={u.name} />)}</datalist>
    <div className="pa-grid">{shown.map(c => <section className="a-card pa-card" key={c.id}>
      <header>
        <span className="pa-icon">{c.winner ? <Trophy size={24} /> : <Gift size={24} />}</span>
        <div><h3>{c.prize}</h3><small>{c.title}</small></div>
        <button className="pa-del" aria-label="Delete contest" onClick={() => window.confirm("Delete this contest?") && save(list.filter(x => x.id !== c.id))}><Trash2 size={16} /></button>
      </header>
      <div className="pa-meta"><span><Calendar size={14} /> {date(c.date)}</span>
        <span className={"pz-tag " + status(c).replace(" ", "-")}>{status(c) === "Upcoming" ? countdown(c.date) : status(c)}</span></div>
      <ol className="pa-steps">
        <li className="done">Created</li><li className={c.winner ? "done" : ""}>Winner</li><li className={c.winner && c.photo ? "done" : ""}>Photo</li>
      </ol>
      <form className="pa-winner" onSubmit={e => { e.preventDefault(); update(c.id, { winner: e.target.winner.value.trim() }); }}>
        <input key={c.winner} name="winner" list="pz-people" defaultValue={c.winner} placeholder="Winner name" aria-label="Winner name" />
        <button className="btn">Save</button>
      </form>
      {!c.winner ? <button className="pa-draw" onClick={() => draw(c.id)}><Shuffle size={16} /> Random draw</button>
        : <label className="pa-photo">{c.photo ? <img src={c.photo} alt="Proof of handover" /> : <Camera size={26} />}
          <span>{c.photo ? "Change proof photo" : "Upload proof photo"}</span>
          <input type="file" accept="image/*" hidden onChange={e => upload(c.id, e.target.files[0])} /></label>}
    </section>)}</div>
  </div>;
}
