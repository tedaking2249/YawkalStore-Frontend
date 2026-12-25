import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { products } from "../../core/data";
import { published } from "../../core/deals";
import { Frame } from "./ui";
import "./home.css";

const today = () => new Date().toLocaleDateString("en-CA");
const load = () => { try { return JSON.parse(localStorage.getItem("deals")) || published; } catch { return published; } };

export default function HomeSlider() {
  const deals = load().filter(d => d.on && d.start <= today() && today() <= d.end && products.some(p => d.ids.includes(p.id)));
  const count = deals.length + 1;
  const track = useRef(null), paused = useRef(false);
  const [at, setAt] = useState(0);
  const go = i => track.current.scrollTo({ left: i * track.current.clientWidth, behavior: "smooth" });

  useEffect(() => {
    if (count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const el = track.current;
      if (!paused.current) go((Math.round(el.scrollLeft / el.clientWidth) + 1) % count);
    }, 5000);
    return () => clearInterval(timer);
  }, [count]);

  return <section className="hs" onPointerEnter={() => paused.current = true} onPointerLeave={() => paused.current = false}
    onTouchStart={() => paused.current = true} onTouchEnd={() => paused.current = false}>
    <div className="hs-track" ref={track} onScroll={e => setAt(Math.round(e.target.scrollLeft / e.target.clientWidth))}>
      <article className="hs-slide">
        <div className="hs-text"><h1>Your next phone, one message away.</h1>
          <p>New and used phones and genuine accessories.</p>
          <Link className="hs-btn" to="/phones">Explore phones</Link></div>
        <div className="hs-art"><Frame p={products[0]} /></div>
      </article>
      {deals.map(d => {
        const item = products.find(p => d.ids.includes(p.id));
        return <article className="hs-slide hs-deal" key={d.id}>
          <div className="hs-text"><span>{d.type}</span><h2>{d.title}</h2>
            <b>-{d.percent}%</b><p>Until {d.end}</p>
            <button className="hs-btn" onClick={() => document.getElementById("deal-" + d.id)?.scrollIntoView({ behavior: "smooth" })}>Shop the deal</button></div>
          <div className="hs-art"><Frame p={item} /></div>
        </article>;
      })}
    </div>
    {count > 1 && <div className="hs-dots">{Array.from({ length: count }, (_, i) =>
      <button key={i} className={i === at ? "on" : ""} onClick={() => go(i)} aria-label={"Slide " + (i + 1)} />)}</div>}
  </section>;
}