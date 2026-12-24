import { useState } from "react";
import { Plus, Pencil, Trash2, X, ImagePlus } from "lucide-react";
import { products } from "../../core/data";
import { money } from "../../core/logic";
import { specsOf } from "../../core/specs";
import { persist } from "./auth";
import { shrinkImage } from "./chatStore";
import "./listings.css";

const brands = ["Samsung", "Apple", "Xiaomi", "Infinix", "Tecno", "Huawei", "Oppo", "Vivo", "Nokia", "Anker", "Oraimo", "Other"];
const rams = ["2 GB", "3 GB", "4 GB", "6 GB", "8 GB", "12 GB", "16 GB"];
const storages = ["32 GB", "64 GB", "128 GB", "256 GB", "512 GB", "1 TB"];

function Pick({ name, label, options, value, optional }) {
  const all = value && !options.includes(value) ? [value, ...options] : options;
  return <label>{label}<select name={name} defaultValue={value || ""} required={!optional}>
    <option value="">Select</option>{all.map(o => <option key={o} value={o}>{o}</option>)}</select></label>;
}

function ListingForm({ item, done }) {
  const [category, setCategory] = useState(item.category || "phone");
  const [image, setImage] = useState(item.image || "");
  const [error, setError] = useState("");
  const specs = item.id ? specsOf(item) : {};
  const upload = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try { setImage(await shrinkImage(file, 600)); setError(""); }
    catch { setError("That photo could not be read. Use a JPG or PNG."); }
  };
  const submit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    delete d.photo;
    d.price = Number(d.price);
    d.image = image;
    if (category !== "phone") { d.ram = ""; d.storage = ""; }
    const before = [...products];
    const next = { seller: products[0].seller, colors: ["#4f46e5", "#22d3ee"], ...item, ...d,
      id: item.id || String(Date.now()), was: d.price < item.was ? item.was : 0 };
    const at = products.findIndex(p => p.id === item.id);
    if (at < 0) products.push(next); else products[at] = next;
    try { persist(); done(); }
    catch { products.splice(0, products.length, ...before); setError("Browser storage is full. Use a smaller photo."); }
  };
  return <div className="lf-overlay">
    <form className="lf" onSubmit={submit}>
      <div className="lf-head"><h2>{item.id ? "Edit listing" : "Add listing"}</h2>
        <button type="button" onClick={done} aria-label="Close"><X size={18} /></button></div>
      <label className="lf-photo lf-wide">
        {image ? <img src={image} alt="Preview" /> : <><ImagePlus size={28} /><span>Upload photo</span></>}
        <input type="file" name="photo" accept="image/*" onChange={upload} /></label>
      <label>Category<select name="category" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="phone">Phone</option><option value="accessory">Accessory</option></select></label>
      <Pick name="brand" label="Brand" options={brands} value={item.brand} />
      <label>Model name<input name="name" defaultValue={item.name} required /></label>
      <Pick name="condition" label="Condition" options={["New", "Used"]} value={item.condition} />
      {category === "phone" && <>
        <Pick name="ram" label="RAM" options={rams} value={specs.RAM} optional />
        <Pick name="storage" label="Storage" options={storages} value={specs.Storage} />
      </>}
      <label>Exchange allowed<select name="exchange" defaultValue={item.exchange || "yes"}><option value="no">No</option><option value="yes">Yes</option></select></label>
      <label>Price (ETB)<input name="price" type="number" min="1" defaultValue={item.price} required /></label>
      <label className="lf-wide">Description<textarea name="description" rows="3" defaultValue={item.description} required /></label>
      {error && <p className="lf-wide a-danger" role="alert">{error}</p>}
      <button className="btn lf-wide">{item.id ? "Save changes" : "Publish listing"}</button>
    </form>
  </div>;
}

export function ListingsPage() {
  const [item, setItem] = useState(null);
  const [q, setQ] = useState("");
  const [, setVersion] = useState(0);
  const remove = p => {
    if (products.length === 1 || !window.confirm(`Delete ${p.name}?`)) return;
    products.splice(products.indexOf(p), 1);
    persist();
    setVersion(v => v + 1);
  };
  return <section className="a-card">
    <div className="lf-bar">
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search listings" />
      <button className="btn" onClick={() => setItem({})}><Plus size={18} /> Add listing</button>
    </div>
    {products.filter(p => `${p.brand} ${p.name}`.toLowerCase().includes(q.toLowerCase())).map(p =>
      <div className="a-item" key={p.id}>
        {p.image ? <img className="a-swatch" src={p.image} alt="" />
          : <span className="a-swatch" style={{ background: `linear-gradient(150deg, ${p.colors.join(",")})` }} />}
        <div><b>{p.brand} {p.name}</b><small>{[p.condition, specsOf(p).RAM, specsOf(p).Storage].filter(Boolean).join(" - ")}</small></div>
        <b>{money(p.price)}</b>
        <button aria-label="Edit" onClick={() => setItem(p)}><Pencil size={16} /></button>
        <button aria-label="Delete" className="a-danger" onClick={() => remove(p)}><Trash2 size={16} /></button>
      </div>)}
    {item && <ListingForm item={item} done={() => setItem(null)} />}
  </section>;
}