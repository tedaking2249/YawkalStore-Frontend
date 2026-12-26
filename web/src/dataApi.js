import { useState, useEffect, useCallback } from "react";
const API = import.meta.env.VITE_API_URL;

async function call(path, method = "GET", body) {
  const token = sessionStorage.getItem("token");
  const res = await fetch(API + "/api/" + path, { method, body: body && JSON.stringify(body),
    headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) } });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "The server could not be reached.");
  return data;
}
const report = e => window.alert(e.message);

// Reloads every 10 seconds so both sides stay up to date
function useRemote(path, shape) {
  const [list, setList] = useState([]);
  const reload = useCallback(() => call(path).then(rows => setList(rows.map(shape))).catch(e => console.error(e.message)), []);
  useEffect(() => { reload(); const timer = setInterval(reload, 10000); return () => clearInterval(timer); }, [reload]);
  return [list, reload];
}
const contest = c => ({ ...c, id: String(c.id) });

export function useContests() {
  const [list, reload] = useRemote("contests", contest);
  const save = async next => {
    try {
      for (const c of next) {
        const old = list.find(x => x.id === c.id);
        if (!old) await call("contests", "POST", c);
        else if (old.winner !== c.winner || old.photo !== c.photo)
          await call("contests/" + c.id, "PATCH", { winner: c.winner, photo: c.photo || null });
      }
      for (const old of list) if (!next.some(c => c.id === old.id)) await call("contests/" + old.id, "DELETE");
    } catch (e) { report(e); }
    reload();
  };
  return [list, save];
}

const exchange = x => ({ ...x, id: String(x.id), productId: String(x.product_id), name: x.customer_name,
  at: Date.parse(x.created_at) });

export function useExchanges() {
  const [list, reload] = useRemote("exchanges", exchange);
  const send = async (...args) => {
    try { await call(...args); await reload(); return true; }
    catch (e) { report(e); reload(); return false; }
  };
  const save = next => send("exchanges", "POST", next[0]);
  const update = (id, changes) => send("exchanges/" + id + (changes.status === "Offer sent" ? "/offer" : "/status"), "PATCH", changes);
  return { list, save, update, error: "" };
}

export async function loadFavorites(user) {
  if (user?.role !== "customer") return [];
  try { return (await call("favorites")).map(String); } catch { return []; }
}
export const saveFavorite = (id, on) => call("favorites/" + id, on ? "PUT" : "DELETE");

export function useEvents() {
  return useRemote("events", e => ({ ...e, at: Number(e.at), detail: e.type === "load" ? Number(e.detail) : e.detail }))[0];
}
export function useUsers() {
  const [users, reload] = useRemote("users", u => u);
  useEffect(() => { if (users.length) localStorage.setItem("users", JSON.stringify(users)); }, [users]);
  const run = (...args) => call(...args).catch(report).then(reload);
  return { users,
    block: u => run("users/" + u.id + "/block", "PATCH", { blocked: !u.blocked }),
    remove: u => run("users/" + u.id, "DELETE") };
}
export async function loadDeals() {
  try { const deals = await call("content/deals"); if (deals) localStorage.setItem("deals", JSON.stringify(deals)); }
  catch (e) { console.error("Deals:", e.message); }
}
export const saveDeals = deals => call("content/deals", "PUT", { deals }).catch(report);

export function useRepairs() {
  const [list, reload] = useRemote("repairs", r => r);
  const send = async (...args) => {
    try { await call(...args); await reload(); return true; } catch (e) { report(e); return false; }
  };
  return { list, book: body => send("repairs", "POST", body), update: (id, body) => send("repairs/" + id, "PATCH", body) };
}
