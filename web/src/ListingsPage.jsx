import { saveProduct, deleteProduct } from "./productsApi";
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
  const [condition, setCondition] = useState(item.condition || "");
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
    if (category !== "phone") { d.ram = ""; d.storage = ""; d.exchange = "no"; }
    const next = { ...item, ...d, was: d.price < item.was ? item.was : 0 };
    saveProduct(next).then(done).catch(err => setError(err.message));
  };
  return <div className="lf-overlay">
    <form className="lf" onSubmit={submit} onChange={e => e.target.name === "condition" && setCondition(e.target.value)}>
      <div className="lf-head"><h2>{item.id ? "Edit listing" : "Add listing"}</h2>
        <button type="button" onClick={done} aria-label="Close"><X size={18} /></button></div>
      <label className="lf-photo lf-wide">
        {image ? <img src={image} alt="Preview" /> : <><ImagePlus size={28} /><span>Upload photo</span></>}
        <input type="file" name="photo" accept="image/*" onChange={upload} /></label>
      <label>Category<select name="category" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="phone">Phone</option><option value="accessory">Accessory</option></select></label>
      {category === "phone"
        ? <Pick name="brand" label="Brand" options={brands} value={item.brand} />
        : <label>Brand<input name="brand" defaultValue={item.category === "accessory" ? item.brand : ""} placeholder="Type the brand" maxLength="60" pattern=".*\S.*" required /></label>}
      <label>Model name<input name="name" defaultValue={item.name} required /></label>
      <Pick name="condition" label="Condition" options={["New", "Used"]} value={item.condition} />
      {category === "phone" && <>
        <Pick name="ram" label="RAM" options={rams} value={specs.RAM} optional />
        <Pick name="storage" label="Storage" options={storages} value={specs.Storage} />
      </>}
      {category === "phone" && <label>Exchange allowed<select name="exchange" defaultValue={item.exchange || "yes"}><option value="no">No</option><option value="yes">Yes</option></select></label>}
      {category === "phone" && <>
        <b className="lf-wide">Specifications (choose or type)</b>
        <label>Screen size and type<input name="d_display" list="d_display" maxLength="60" required defaultValue={specs["Display"] || ""} /></label>
        <datalist id="d_display">{["6.1\" OLED","6.5\" LCD","6.5\" AMOLED","6.7\" AMOLED","6.8\" AMOLED"].map(o => <option key={o} value={o} />)}</datalist>
        <label>Processor<input name="d_processor" list="d_processor" maxLength="60" required defaultValue={specs["Processor"] || ""} /></label>
        <datalist id="d_processor">{["Snapdragon 8 Gen 3","Snapdragon 685","Apple A15 Bionic","Apple A17 Pro","MediaTek Helio G99","Exynos 1380","Unisoc T606"].map(o => <option key={o} value={o} />)}</datalist>
        <label>Rear camera<input name="d_rear" list="d_rear" maxLength="60" required defaultValue={specs["Rear camera"] || ""} /></label>
        <datalist id="d_rear">{["13 MP","50 MP","64 MP","108 MP","200 MP","12 MP + 12 MP"].map(o => <option key={o} value={o} />)}</datalist>
        <label>Front camera<input name="d_front" list="d_front" maxLength="60" required defaultValue={specs["Front camera"] || ""} /></label>
        <datalist id="d_front">{["5 MP","8 MP","12 MP","16 MP","32 MP","50 MP"].map(o => <option key={o} value={o} />)}</datalist>
        <label>Battery capacity<input name="d_battery" list="d_battery" maxLength="60" required defaultValue={specs["Battery"] || ""} /></label>
        <datalist id="d_battery">{["3000 mAh","4000 mAh","4500 mAh","5000 mAh","6000 mAh"].map(o => <option key={o} value={o} />)}</datalist>
        <label>Operating system<input name="d_os" list="d_os" maxLength="60" defaultValue={specs["Operating system"] || ""} /></label>
        <datalist id="d_os">{["Android 13","Android 14","Android 15","iOS 17","iOS 18"].map(o => <option key={o} value={o} />)}</datalist>
      </>}
      {category === "phone" && !condition && <p className="lf-wide">Choose New or Used to see the matching details.</p>}
      {category === "phone" && condition === "New" && <>
        <b className="lf-wide">New phone details</b>
        <label>Warranty<select name="n_warranty" defaultValue={item.inspection?.warranty || "12 months"}>{["No warranty", "3 months", "6 months", "12 months", "24 months"].map(o => <option key={o}>{o}</option>)}</select></label>
        <label>Box<select name="n_sealed" defaultValue={item.inspection?.sealed || "Sealed"}>{["Sealed", "Opened, unused"].map(o => <option key={o}>{o}</option>)}</select></label>
        <label className="lf-wide">What is in the box<input name="n_box" maxLength="200" placeholder="Phone, charger, cable" defaultValue={item.inspection?.box || ""} /></label>
      </>}
      {category === "phone" && condition === "Used" && <>
        <b className="lf-wide">Inspection report (used phones)</b>
        <label>Condition grade<select name="i_grade" required defaultValue={item.inspection?.grade || ""}><option value="">Select</option><option value="A">A - Like new</option><option value="B">B - Good</option><option value="C">C - Visible wear</option></select></label>
        <label>Battery health %<input name="i_battery" type="number" min="1" max="100" defaultValue={item.inspection?.battery || ""} /></label>
        <label>Screen<select name="i_screen" defaultValue={item.inspection?.screen || "Original, no damage"}>{["Original, no damage", "Light scratches", "Cracked", "Replaced"].map(o => <option key={o}>{o}</option>)}</select></label>
        <label>IMEI checked<select name="i_imei" defaultValue={item.inspection?.imei || "no"}><option value="no">No</option><option value="yes">Yes</option></select></label>
        <label className="lf-wide">Repairs done<input name="i_repairs" maxLength="300" placeholder="None" defaultValue={item.inspection?.repairs || ""} /></label>
      </>}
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
        <div><b>{p.brand} {p.name}</b><small>{[p.condition, specsOf(p).RAM, specsOf(p).Storage].filter(Boolean).join(" - ")}</small></div>
        <b>{money(p.price)}</b>
        <button aria-label="Edit" onClick={() => setItem(p)}><Pencil size={16} /></button>
        <button aria-label="Delete" className="a-danger" onClick={() => remove(p)}><Trash2 size={16} /></button>
      </div>)}
    {item && <ListingForm item={item} done={() => setItem(null)} />}
  </section>;
}