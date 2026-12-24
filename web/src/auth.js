import { signInWithCustomToken, setPersistence, browserSessionPersistence, signOut as fbSignOut } from "firebase/auth";
import { products } from "../../core/data";
import { fbAuth } from "./firebase";
import { log } from "./track";

const API = import.meta.env.VITE_API_URL;
const read = (s, k) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } };
const saved = read(localStorage, "products");
if (saved?.length) products.splice(0, products.length, ...saved);

export const currentUser = () => read(sessionStorage, "account");
export const persist = () => localStorage.setItem("products", JSON.stringify(products));
export const allCustomers = () => read(localStorage, "users") || [];

async function call(path, token, body) {
  const res = await fetch(API + path, { method: body ? "POST" : "GET", body: body && JSON.stringify(body),
    headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) } });
  if (!res.ok) throw new Error(path + " " + res.status);
  return res.json();
}
async function enter(path, body) {
  try {
    const { token, user } = await call(path, null, body);
    const firebase = await call("/api/firebase-token", token);
    await setPersistence(fbAuth, browserSessionPersistence);
    await signInWithCustomToken(fbAuth, firebase.token);
    sessionStorage.setItem("token", token);
    sessionStorage.setItem("account", JSON.stringify(user));
    if (user.role === "admin") localStorage.setItem("users", JSON.stringify(await call("/api/users", token)));
    else log(path.endsWith("register") ? "signup" : "signin", user.email);
    return user;
  } catch (e) { console.error("Sign in:", e.message); return null; }
}
export const signIn = (email, password) => enter("/api/auth/login", { email, password });
export const signUp = (name, email, password) => enter("/api/auth/register", { name, email, password });
export const signOut = () => { sessionStorage.removeItem("account"); sessionStorage.removeItem("token"); fbSignOut(fbAuth); };