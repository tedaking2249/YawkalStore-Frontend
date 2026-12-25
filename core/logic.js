export const money = n => "ETB " + n.toLocaleString("en-US");
export function filterProducts(list, f) {
  const q = (f.q || "").toLowerCase();
  const out = list.filter(p =>
    `${p.brand} ${p.name} ${p.description}`.toLowerCase().includes(q) &&
    (!f.category || p.category === f.category) &&
    (!f.brand || p.brand === f.brand) &&
    (!f.condition || p.condition === f.condition) &&
    (!f.min || p.price >= Number(f.min)) && (!f.max || p.price <= Number(f.max)));
  if (f.sort === "low") return out.sort((a,b) => a.price - b.price);
  if (f.sort === "high") return out.sort((a,b) => b.price - a.price);
  return out.sort((a,b) => b.id - a.id);
}