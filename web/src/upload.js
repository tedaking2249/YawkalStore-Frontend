import { shrinkImage } from "./chatStore";

export async function upload(file) {
  let body = file, name = file.name || "file";
  if (file.type.startsWith("image/")) {
    try { body = await (await fetch(await shrinkImage(file, 1280))).blob(); name = "photo.jpg"; } catch {}
  }
  if (body.size > 10 * 1024 * 1024) throw new Error("The file is larger than 10 MB.");
  console.time("1-sign");
  const res = await fetch(import.meta.env.VITE_API_URL + "/api/uploads/sign", { method: "POST",
    headers: { Authorization: "Bearer " + sessionStorage.getItem("token") } });
  console.timeEnd("1-sign");
  if (!res.ok) throw new Error("Upload permission failed (" + res.status + "). Check the backend, or sign in again.");
  const { cloud, ...fields } = await res.json();
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => form.append(k, v));
  form.append("file", body, name);
  console.log("size KB", Math.round(body.size / 1024));
  console.time("2-cloudinary");
  const sent = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/auto/upload`, { method: "POST", body: form });
  console.timeEnd("2-cloudinary");
  if (!sent.ok) throw new Error("Upload failed: " + ((await sent.json().catch(() => null))?.error?.message || sent.status));
  return (await sent.json()).secure_url;
}