import { saveProduct, deleteProduct, setSold } from "./productsApi";
import { useState } from "react";
import { Plus, Pencil, Trash2, X, ImagePlus, Smartphone, Headphones } from "lucide-react";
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

function Chips({ name, label, options, value, optional }) {
  const all = value && !options.includes(value) ? [value, ...options] : options;
  return <fieldset className="nf-chips"><legend>{label}</legend>{all.map(o => <label key={o}>
    <input type="radio" name={name} value={o} defaultChecked={o === value} required={!optional} /><span>{o}</span></label>)}</fieldset>;
}

function ListingForm({ item, done }) {
  const [category, setCategory] = useState(item.category || "phone");
  const [image, setImage] = useState(item.image || "");
  const [condition, setCondition] = useState(item.condition || "");
  const [draft, setDraft] = useState({ brand: item.brand || "", name: item.name || "", price: item.price || "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const specs = item.id ? specsOf(item) : {};
  const phone = category === "phone";
  const read = async file => {
    if (!file) return;
    try { setImage(await shrinkImage(file, 600)); setError(""); }
    catch { setError("That photo could not be read. Use a JPG or PNG."); }
  };
  const change = e => {
    const { name, value } = e.target;
    if (name === "condition") setCondition(value);
    if (name in draft) setDraft(d => ({ ...d, [name]: value }));
  };
  const submit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    delete d.photo;
    d.price = Number(d.price);
    d.image = image;
    d.sold = !!d.sold;
    d.category = category;
    d.exchange = phone && d.exchange ? "yes" : "no";
    if (!phone) { d.ram = ""; d.storage = ""; }
    const next = { ...item, ...d, was: d.price < item.was ? item.was : 0 };
    setBusy(true); setError("");
    saveProduct(next).then(done).catch(err => { setError(err.message); setBusy(false); });
  };
  const pick = (name, label, options, fallback) => <label>{label}<select name={name} defaultValue={item.inspection?.[name.slice(2)] || fallback}>{options.map(o => <option key={o}>{o}</option>)}</select></label>;

  return <div className="lf-overlay">
    <form className="lf nf" onSubmit={submit} onChange={change}>
      <div className="nf-head"><h2>{item.id ? "Edit listing" : "Add listing"}</h2>
        <button type="button" onClick={done} aria-label="Close"><X size={18} /></button></div>

      <label className="nf-preview" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); read(e.dataTransfer.files[0]); }}>
        {image ? <img src={image} alt="Selected photo" /> : <ImagePlus size={30} />}
        <div><small>{draft.brand || "Brand"}{condition && " - " + condition}</small><b>{draft.name || "Model name"}</b>
          <strong>{draft.price ? money(Number(draft.price)) : "ETB 0"}</strong>
          <span className="nf-hint">{image ? "Tap to change photo" : "Tap to add photo"}</span></div>
        <input type="file" name="photo" accept="image/*" onChange={e => read(e.target.files[0])} />
      </label>

      <section><h3>Product</h3>
        <div className="nf-seg">{[["phone", "Phone", Smartphone], ["accessory", "Accessory", Headphones]].map(([v, label, Icon]) =>
          <button type="button" key={v} className={category === v ? "on" : ""} aria-pressed={category === v} onClick={() => setCategory(v)}><Icon size={20} /> {label}</button>)}</div>
        <div className="nf-two">
          {phone ? <Pick name="brand" label="Brand" options={brands} value={item.brand} />
            : <label>Brand<input name="brand" defaultValue={item.category === "accessory" ? item.brand : ""} placeholder="Type the brand" maxLength="60" pattern=".*\S.*" required /></label>}
          <label>Model name<input name="name" defaultValue={item.name} required /></label>
        </div>
        <Chips name="condition" label="Condition" options={["New", "Used"]} value={item.condition} />
      </section>

      {phone && <section><h3>Specifications</h3>
        <Chips name="ram" label="RAM" options={rams} value={specs.RAM} optional />
        <Chips name="storage" label="Storage" options={storages} value={specs.Storage} />
        <label className="nf-switch"><span>Exchange allowed</span><input type="checkbox" name="exchange" defaultChecked={item.exchange !== "no"} /></label>
      </section>}

      {phone && <section><h3>Full specifications (choose or type)</h3>
        <div className="nf-two">{[
          ["d_display", "Screen size and type", "Display", ["6.1\" OLED", "6.5\" LCD", "6.5\" AMOLED", "6.7\" AMOLED", "6.8\" AMOLED"]],
          ["d_processor", "Processor", "Processor", ["Snapdragon 8 Gen 3", "Snapdragon 685", "Apple A15 Bionic", "Apple A17 Pro", "MediaTek Helio G99", "Exynos 1380", "Unisoc T606"]],
          ["d_rear", "Rear camera", "Rear camera", ["13 MP", "50 MP", "64 MP", "108 MP", "200 MP", "12 MP + 12 MP"]],
          ["d_front", "Front camera", "Front camera", ["5 MP", "8 MP", "12 MP", "16 MP", "32 MP", "50 MP"]],
          ["d_battery", "Battery capacity", "Battery", ["3000 mAh", "4000 mAh", "4500 mAh", "5000 mAh", "6000 mAh"]],
          ["d_os", "Operating system", "Operating system", ["Android 13", "Android 14", "Android 15", "iOS 17", "iOS 18"]]
        ].map(([name, label, key, options]) => <label key={name}>{label}
          <input name={name} list={name} maxLength="60" required={name !== "d_os"} defaultValue={specs[key] || ""} />
          <datalist id={name}>{options.map(o => <option key={o} value={o} />)}</datalist></label>)}</div>
      </section>}

      {phone && condition === "New" && <section><h3>New phone details</h3>
        <div className="nf-two">{pick("n_warranty", "Warranty", ["No warranty", "3 months", "6 months", "12 months", "24 months"], "12 months")}
          {pick("n_sealed", "Box", ["Sealed", "Opened, unused"], "Sealed")}</div>
        <label>What is in the box<input name="n_box" maxLength="200" placeholder="Phone, charger, cable" defaultValue={item.inspection?.box || ""} /></label>
      </section>}

      {phone && condition === "Used" && <section><h3>Inspection report</h3>
        <div className="nf-two">
          <label>Condition grade<select name="i_grade" required defaultValue={item.inspection?.grade || ""}><option value="">Select</option><option value="A">A - Like new</option><option value="B">B - Good</option><option value="C">C - Visible wear</option></select></label>
          <label>Battery health %<input name="i_battery" type="number" min="1" max="100" defaultValue={item.inspection?.battery || ""} /></label>
          {pick("i_screen", "Screen", ["Original, no damage", "Light scratches", "Cracked", "Replaced"], "Original, no damage")}
          <label>IMEI checked<select name="i_imei" defaultValue={item.inspection?.imei || "no"}><option value="no">No</option><option value="yes">Yes</option></select></label>
        </div>
        <label>Repairs done<input name="i_repairs" maxLength="300" placeholder="None" defaultValue={item.inspection?.repairs || ""} /></label>
      </section>}

      <section><h3>Price and description</h3>
        <label className="nf-switch"><span>Sold out</span><input type="checkbox" name="sold" defaultChecked={!!item.sold} /></label>
        <label>Price (ETB)<input name="price" type="number" min="1" defaultValue={item.price} required /></label>
        <label>Description<textarea name="description" rows="4" maxLength="2000" defaultValue={item.description} required /></label>
      </section>

      <div className="nf-foot">{error && <p className="a-danger" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? "Saving..." : item.id ? "Save changes" : "Publish listing"}</button></div>
    </form>
  </div>;
}



export function ListingsPage() {
  const [item, setItem] = useState(() => new URLSearchParams(window.location.search).has("new") ? {} : null);
  const [q, setQ] = useState("");
  const [, setVersion] = useState(0);
  const toggleSold = async p => {
    if (!window.confirm(p.sold ? `Mark ${p.name} as available?` : `Mark ${p.name} as sold out?`)) return;
    try { await setSold(p, !p.sold); } catch (err) { return window.alert(err.message); }
    setVersion(v => v + 1);
  };
  const remove = async p => {
    if (products.length === 1 || !window.confirm(`Delete ${p.name}?`)) return;
    try { await deleteProduct(p); } catch (err) { return window.alert(err.message); }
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
        <div><b>{p.brand} {p.name}</b><small>{[p.sold && "SOLD OUT", p.condition, specsOf(p).RAM, specsOf(p).Storage].filter(Boolean).join(" - ")}</small></div>
        <b>{money(p.price)}</b>
        <button className={"sold-btn" + (p.sold ? " on" : "")} aria-pressed={!!p.sold} onClick={() => toggleSold(p)}>{p.sold ? "Sold out" : "Available"}</button>
        <button aria-label="Edit" onClick={() => setItem(p)}><Pencil size={16} /></button>
        <button aria-label="Delete" className="a-danger" onClick={() => remove(p)}><Trash2 size={16} /></button>
      </div>)}
    {item && <ListingForm item={item} done={() => setItem(null)} />}
  </section>;
}