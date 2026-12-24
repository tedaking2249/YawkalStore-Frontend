import { ContactIcons } from "./Contact";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Heart, Phone, Send, X } from "lucide-react";
import { money } from "../../core/logic";
import { specsOf } from "../../core/specs";

function Art({ p }) {
  if (p.image) return <img className="p-photo" src={p.image} alt={p.name} />;
  const bg = { background: `linear-gradient(150deg, ${p.colors[0]}, ${p.colors[1]})` };
  return <div className={p.category === "phone" ? "phone" : "gadget"}><div style={bg}>{p.brand}</div></div>;
}

export function Frame({ p, big }) {
  return <div className={`stage ${big ? "big" : "click"}`}><Art p={p} /></div>;
}

export function Grid({ items, favs, toggle }) {
  if (!items.length) return <p className="empty">Nothing found. Try other filters.</p>;
  return <div className="grid">{items.map(p =>
    <article key={p.id}>
      <button className={`fav ${favs.includes(p.id) ? "on" : ""}`} onClick={() => toggle(p.id)}
        aria-label="Favorite"><Heart size={18} /></button>
      {p.was > 0 && <em>Sale</em>}
      <Link to={`/product/${p.id}`}>
        <Frame p={p} />
        <small>{p.brand} - {p.condition}</small>
        <h3>{p.name}</h3>
        <strong>{money(p.price)}</strong> {p.was > 0 && <s>{money(p.was)}</s>}
      </Link>
    </article>)}</div>;
}