import { products } from "../../core/data";

const API = import.meta.env.VITE_API_URL;
const seller = { ...products[0].seller };
const shape = p => ({ ...p, id: String(p.id), seller, colors: ["#4f46e5", "#22d3ee"] });
const sample = Object.fromEntries(products.map(p => [p.id, p.colors]));

async function call(path, method = "GET", body) {
  const res = await fetch(API + "/api/products" + path, { method, body: body && JSON.stringify(body),
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + sessionStorage.getItem("token") } });
  if (!res.ok) throw new Error(res.status === 401 ? "Please sign in again." : "The server could not save this change.");
  return res.status === 204 ? null : res.json();
}
export async function loadProducts() {
  try {
    const rows = await call("");
    if (rows.length) products.splice(0, products.length,
      ...rows.reverse().map(r => ({ ...shape(r), colors: sample[r.id] || shape(r).colors })));
  } catch (e) { console.error("Products:", e.message); }
}
export async function saveProduct(p) {
  const row = shape(await call(p.id ? "/" + p.id : "", p.id ? "PUT" : "POST", p));
  if (p.category === "phone" && ("i_grade" in p || "n_warranty" in p))
    row.inspection = (await call("/" + row.id + "/inspection", "PUT", "n_warranty" in p
      ? { grade: "New", warranty: p.n_warranty, sealed: p.n_sealed, box: p.n_box }
      : { grade: p.i_grade, battery: p.i_battery, screen: p.i_screen, repairs: p.i_repairs, imei: p.i_imei })).inspection;
  if (p.category === "phone" && "d_display" in p)
    row.details = (await call("/" + row.id + "/details", "PUT", { display: p.d_display, processor: p.d_processor,
      rear: p.d_rear, front: p.d_front, battery: p.d_battery, os: p.d_os })).details;
    if (!p.id) await call("/" + row.id + "/announce", "POST").catch(e => console.error("Telegram:", e.message));
  if (p.id) row.sold = (await call("/" + row.id + "/sold", "PUT", { sold: p.sold === true })).sold;
  const at = products.findIndex(x => x.id === row.id);
  if (at < 0) products.push(row); else products[at] = row;
}
export async function deleteProduct(p) {
  await call("/" + p.id, "DELETE");
  products.splice(products.indexOf(p), 1);
}
export async function setSold(p, sold) {
  p.sold = (await call("/" + p.id + "/sold", "PUT", { sold })).sold;
}