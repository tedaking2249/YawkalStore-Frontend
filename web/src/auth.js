import { log, read as stored } from "./track";
const isBlocked = email => stored("blocked", []).includes(email);
import { products } from "../../core/data";

// DEMO ONLY: move accounts and role checks to the server later.
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const hash = async t => Array.from(new Uint8Array(
  await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))),
  b => b.toString(16).padStart(2, "0")).join("");

const demo = [
  { email: "abebe@store.test", password: "abebe123", role: "customer", name: "Abebe" },
  { email: "sara@store.test", password: "sara1234", role: "customer", name: "Sara" },
  { email: "admin@store.test", password: "admin123", role: "admin", name: "Admin" },
  { email: "user@store.test", password: "user123", role: "customer", name: "Customer" }
];
const customers = () => read("users") || [];

const saved = read("products");
if (saved?.length) products.splice(0, products.length, ...saved);

export const currentUser = () => [...demo, ...customers()].filter(x => !isBlocked(x.email)).find(u => u.email === JSON.parse(sessionStorage.getItem("session"))) || null;
const start = u => { if (isBlocked(u.email)) return null; log("signin", u.email, u.email); sessionStorage.setItem("session", JSON.stringify(u.email)); return u; };

export async function signIn(email, password) {
  email = email.toLowerCase();
  const h = await hash(password);
  const u = demo.find(x => x.email === email && x.password === password)
    || customers().find(x => x.email === email && x.hash === h);
  return u ? start(u) : null;
}
export async function signUp(name, email, password) {
  email = email.toLowerCase();
  const h = await hash(password);
  if ([...demo, ...customers()].some(u => u.email === email)) return null;
  const u = { name, email, hash: h, role: "customer" };
  localStorage.setItem("users", JSON.stringify([...customers(), u]));
  log("signup", u.email, u.email); return start(u);
}
export const signOut = () => sessionStorage.removeItem("session");
export const persist = () => localStorage.setItem("products", JSON.stringify(products));
export const allCustomers = () => [...demo, ...customers()]
  .filter(u => u.role === "customer").map(({ name, email }) => ({ name, email }));
