import { ContactIcons } from "./Contact";
import { useState, useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { products } from "../../core/data";
import { filterProducts, money } from "../../core/logic";
import { Grid, Frame } from "./ui";
import { Price, DealsHome } from "./Deals";
import { specsOf } from "../../core/specs";
import { similarTo } from "../../core/similar";

export function Home(props) {
  return <>
    <section className="hero">
      <div><h1>Your next phone, one message away.</h1>
        <p>New and used phones and genuine accessories.</p>
        <Link className="btn" to="/phones">Explore phones</Link></div>
      <Link to={"/product/" + products[0].id}><Frame p={products[0]} big /></Link>
    </section>
    <DealsHome {...props} />
    <h2>Recently added</h2><Grid items={filterProducts(products, {}).slice(0, 4)} {...props} />
    <h2>Discounted</h2><Grid items={products.filter(p => p.was)} {...props} />
  </>;
}

export function Catalog({ category, ...props }) {
  const [params] = useSearchParams();
  const q = params.get("q") || "";
  const [f, setF] = useState({ sort: "new" });
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [q]);
  const set = (k, v) => { setF({ ...f, [k]: v }); setPage(1); };
  const base = products.filter(p => !category || p.category === category);
  const items = filterProducts(base, { ...f, q });
  const select = (k, label, opts) =>
    <label>{label}<select value={f[k] || ""} onChange={e => set(k, e.target.value)}>
      <option value="">All</option>{opts.map(o => <option key={o}>{o}</option>)}</select></label>;
  return <>
    <div className="bar">
      <h2>{category === "phone" ? "Smartphones" : category ? "Accessories" : "Shop"} <i>{items.length}</i></h2>
      <select value={f.sort} onChange={e => set("sort", e.target.value)}>
        <option value="new">Newest</option><option value="low">Price: low to high</option>
        <option value="high">Price: high to low</option></select>
      <button className="btn only-mobile" onClick={() => setOpen(!open)}><SlidersHorizontal size={16} /> Filters</button>
    </div>
    <div className="chips">{["", ...new Set(base.map(p => p.brand))].map(b =>
      <button key={b} className={(f.brand || "") === b ? "on" : ""} onClick={() => set("brand", b)}>{b || "All"}</button>)}
    </div>
    <div className="layout">
      {open && <div className="f-shade" onClick={() => setOpen(false)} />}
      <aside className={open ? "open" : ""}>
        <div className="f-head"><b>Filters</b><button onClick={() => setOpen(false)} aria-label="Close">&times;</button></div>
        {select("condition", "Condition", ["New", "Used"])}
        <label>Max price (ETB)<input type="number" min="0" value={f.max || ""} onChange={e => set("max", e.target.value)} /></label>
        <div className="f-actions">
        <button onClick={() => { setF({ sort: "new" }); setPage(1); }}>Reset all</button>
        <button className="btn only-mobile" onClick={() => setOpen(false)}>Apply ({items.length})</button>
        </div>
      </aside>
      <div>
        <Grid items={items.slice(0, page * 6)} {...props} />
        {items.length > page * 6 && <button className="btn more" onClick={() => setPage(page + 1)}>Load more</button>}
      </div>
    </div>
  </>;
}

export function Detail(props) {
  const { id } = useParams();
  const p = products.find(x => x.id === id);
  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  if (!p) return <p className="empty">Listing not found.</p>;
  return <>
    <div className="detail">
      <Frame p={p} big />
      <div>
        <small>{p.brand} - {p.condition} - Available</small><h1>{p.name}</h1>
        <h2><Price p={p} /></h2>
        <p>{p.description}</p>
        <table className="spec-table"><tbody>{Object.entries(specsOf(p)).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
        {p.category === "phone" && p.exchange !== "no" && <Link className="btn ex-btn" to={"/exchange?product=" + p.id}>Request exchange</Link>}
        <h3>Contact Yawkal Mobile</h3>
        <Link className="btn" to={"/chat?about=" + encodeURIComponent(p.name)}>Chat</Link> 
        <ContactIcons />
      </div>
    </div>
    <h2>Similar</h2>
    <Grid items={similarTo(p, products)} {...props} />
  </>;
}

export function Favorites(props) {
  const items = products.filter(p => props.favs.includes(p.id));
  return <>
    <div className="bar"><h2>Favorites <i>{items.length}</i></h2></div>
    {items.length ? <Grid items={items} {...props} />
      : <p className="empty">No favorites yet. <Link to="/phones"><b>Explore phones</b></Link></p>}
  </>;
}
