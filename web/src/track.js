export const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const who = () => { try { return JSON.parse(sessionStorage.getItem("session")); } catch { return null; } };

export function log(type, detail = "") {
  const token = sessionStorage.getItem("token");
  fetch(import.meta.env.VITE_API_URL + "/api/events", { method: "POST", keepalive: true,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
    body: JSON.stringify({ type, detail: String(detail) }) }).catch(() => {});
}

const view = () => log("view", location.pathname + location.search);
const push = history.pushState.bind(history);
history.pushState = (...args) => { push(...args); view(); };
window.addEventListener("popstate", view);
window.addEventListener("load", () => setTimeout(() =>
  log("load", Math.round(performance.getEntriesByType("navigation")[0]?.duration || 0))));
window.addEventListener("error", e => log("error", e.message));
document.addEventListener("click", e => {
  const link = e.target.closest?.('a[href^="tel:"], a[href*="t.me"], a[href*="wa.me"], a[href*="tiktok.com"]');
  if (link) log("contact", link.href.startsWith("tel:") ? "Call" : link.href.includes("wa.me") ? "WhatsApp" : link.href.includes("tiktok") ? "TikTok" : "Telegram");
}, true);
view();