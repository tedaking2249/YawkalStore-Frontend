import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, doc, onSnapshot, setDoc, addDoc, query, orderBy } from "firebase/firestore";
import { db, fbAuth } from "./firebase";

export const STORE_NAME = "Store Admin";
let chats = {}, stops = [];
const listeners = new Set();
const emit = () => { chats = { ...chats }; listeners.forEach(f => f(chats)); };
const failed = e => console.error("Chat:", e.message);

// One thread = chats/{email}, with its messages underneath
function watch(id) {
  let info = {}, messages = [];
  const apply = () => { if (messages.length) { chats[id] = { ...info, messages }; emit(); } };
  stops.push(onSnapshot(doc(db, "chats", id), s => { info = s.data() || {}; apply(); }, failed));
  stops.push(onSnapshot(query(collection(db, "chats", id, "messages"), orderBy("at")),
    s => { messages = s.docs.map(d => d.data()); apply(); }, failed));
}
onAuthStateChanged(fbAuth, async user => {
  stops.forEach(stop => stop()); stops = []; chats = {}; emit();
  if (!user) return;
  const { claims } = await user.getIdTokenResult();
  if (claims.role !== "admin") return watch(claims.mail);
  const seen = new Set();
  stops.push(onSnapshot(collection(db, "chats"), s => s.docs.forEach(d => {
    if (!seen.has(d.id)) { seen.add(d.id); watch(d.id); }
  }), failed));
});

export function useChats() {
  const [state, setState] = useState(chats);
  useEffect(() => { listeners.add(setState); setState(chats); return () => listeners.delete(setState); }, []);
  return state;
}
export function sendMessage(email, user, content, name) {
  const at = Date.now();
  setDoc(doc(db, "chats", email), { name: name || chats[email]?.name || user.name, read: { [user.role]: at } }, { merge: true })
    .then(() => addDoc(collection(db, "chats", email, "messages"), { from: user.role, at, ...content }))
    .catch(e => { failed(e); window.alert("Message was not sent. Please try again."); });
  return true;
}
export function markRead(email, role) {
  const thread = chats[email];
  if (thread && unread(thread, role)) setDoc(doc(db, "chats", email), { read: { [role]: Date.now() } }, { merge: true }).catch(failed);
}
export const unread = (thread, role) =>
  thread.messages.filter(m => m.from !== role && m.at > (thread.read?.[role] || 0)).length;

export const preview = m => m.text || (m.audio ? "Voice message" : m.file?.name) || (m.image ? "Photo" : m.product?.name) || "";

export const clock = at => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function dayLabel(at) {
  const day = new Date(at).toDateString();
  if (day === new Date().toDateString()) return "Today";
  if (day === new Date(Date.now() - 864e5).toDateString()) return "Yesterday";
  return new Date(at).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
}

export const shortTime = at => (dayLabel(at) === "Today" ? clock(at) : dayLabel(at));

// Shrinks a photo before saving, so it fits in browser storage.
export function shrinkImage(file, max = 900) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.75));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
    img.src = url;
  });
}
