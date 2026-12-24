import { useState, useEffect } from "react";

// DEMO ONLY: chats stay in this browser. Replace these functions with API calls
// when the backend exists; Chat.jsx and Chats.jsx do not need to change much.
export const STORE_NAME = "Store Admin";

const load = () => {
  try { return JSON.parse(localStorage.getItem("chats")) || {}; } catch { return {}; }
};

// Returns false when the browser storage is full.
const save = all => {
  try { localStorage.setItem("chats", JSON.stringify(all)); } catch { return false; }
  window.dispatchEvent(new Event("chats"));
  return true;
};

export function useChats() {
  const [chats, setChats] = useState(load);
  useEffect(() => {
    const sync = () => setChats(load());
    window.addEventListener("storage", sync); // other tabs
    window.addEventListener("chats", sync);   // this tab
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("chats", sync);
    };
  }, []);
  return chats;
}

export function sendMessage(email, user, content, name) {
  const all = load();
  const thread = all[email] || { name: name || user.name, messages: [] };
  thread.messages.push({ from: user.role, at: Date.now(), ...content });
  thread.read = { ...thread.read, [user.role]: Date.now() };
  all[email] = thread;
  return save(all);
}

export function markRead(email, role) {
  const all = load();
  const thread = all[email];
  if (!thread || !unread(thread, role)) return;
  thread.read = { ...thread.read, [role]: Date.now() };
  save(all);
}

export const unread = (thread, role) =>
  thread.messages.filter(m => m.from !== role && m.at > (thread.read?.[role] || 0)).length;

export const preview = m => m.text || (m.image ? "Photo" : m.product?.name) || "";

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
