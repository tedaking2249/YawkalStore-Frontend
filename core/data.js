import { contact } from "./contact";
const rows = [
 ["Samsung","Galaxy S24","phone","New",68000,75000,"#7c3aed","#ec4899"],
 ["Apple","iPhone 13","phone","Used",52000,0,"#0f172a","#475569"],
 ["Xiaomi","Redmi Note 13","phone","New",24500,27000,"#0ea5e9","#22d3ee"],
 ["Infinix","Note 40","phone","New",21000,0,"#059669","#a3e635"],
 ["Tecno","Camon 30","phone","New",26000,0,"#f97316","#facc15"],
 ["Samsung","Galaxy A15","phone","Used",14500,17000,"#2563eb","#93c5fd"],
 ["Apple","AirPods Pro","accessory","New",14000,16000,"#94a3b8","#e2e8f0"],
 ["Anker","20W Charger","accessory","New",1500,0,"#334155","#64748b"],
 ["Oraimo","Power Bank 20000","accessory","New",2800,3300,"#16a34a","#14532d"]
];
export const products = rows.map(([brand,name,category,condition,price,was,c1,c2], i) => ({
  id: String(i+1), brand, name, category, condition, price, was, colors: [c1,c2],
  description: `${brand} ${name}, ${condition.toLowerCase()} and checked by the store.`,
  seller: { name: contact.name, phone: contact.phone, telegram: contact.telegram }
}));