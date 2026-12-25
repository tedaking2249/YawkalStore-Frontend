import { useState, useRef, useEffect } from "react";
import { Camera, ImagePlus, Paperclip, Mic, Square, FileText, Loader } from "lucide-react";
import { upload } from "./upload";
import "./media.css";

export function MediaButtons({ send }) {
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    setSecs(0);
    if (!recording) return;
    const start = Date.now();
    const id = setInterval(() => setSecs(Math.floor((Date.now() - start) / 1000)), 250);
    return () => clearInterval(id);
  }, [recording]);
  const recorder = useRef(null), alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; if (recorder.current?.state === "recording") recorder.current.stop(); };
  }, []);

  const post = async (file, content) => {
    setBusy(true);
    try { send(content(await upload(file))); }
    catch (e) { window.alert(e.message); }
    setBusy(false);
  };
  const picked = e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    post(file, url => file.type.startsWith("image/") ? { image: url } : { file: { url, name: file.name } });
  };
  const voice = async () => {
    if (recording) return recorder.current.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 }), parts = [];
      rec.ondataavailable = e => parts.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        if (!alive.current) return;   // left the chat: discard
        setRecording(false);
        const type = rec.mimeType.split(";")[0];
        post(new File(parts, "voice." + (type.includes("mp4") ? "m4a" : "webm"), { type }), url => ({ audio: url }));
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
    } catch { window.alert("Microphone is not available. Allow access, and use https or localhost."); }
  };

  if (busy) return <span className="c-icon md-busy" aria-label="Uploading"><Loader size={22} /></span>;
  return <span className="md-buttons">
    {!recording && <>
      <label className="c-icon md-camera" aria-label="Take a photo"><Camera size={21} />
        <input type="file" accept="image/*" capture="environment" onChange={picked} hidden /></label>
      <label className="c-icon" aria-label="Send a photo"><ImagePlus size={21} />
        <input type="file" accept="image/*" onChange={picked} hidden /></label>
      <label className="c-icon" aria-label="Send a file"><Paperclip size={21} />
        <input type="file" accept=".pdf,.doc,.docx,.xlsx,.txt" onChange={picked} hidden /></label>
    </>}
    {recording && <span className="md-timer" role="timer"><i /><span>Recording</span> <b>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</b></span>}
    <button type="button" className={"c-icon" + (recording ? " md-rec" : "")} onClick={voice}
      aria-label={recording ? "Stop and send" : "Record voice"}>{recording ? <Square size={20} /> : <Mic size={21} />}</button>
  </span>;
}

export function Media({ m }) {
  return <>
    {m.audio && <audio className="md-audio" controls preload="none" src={m.audio.replace(/\.\w+$/, ".mp3")} />}
    {m.file && <a className="md-file" href={m.file.url} target="_blank" rel="noreferrer"><FileText size={20} /> {m.file.name}</a>}
  </>;
}