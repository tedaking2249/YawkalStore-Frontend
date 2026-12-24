import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { products } from "../../core/data";
import { money } from "../../core/logic";
import { signIn, persist } from "./auth";

export function Protected({ user, roles, children }) {
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <p className="empty">You do not have access to this page.</p>;
  return children;
}

export function Login({ onLogin }) {
  const [error, setError] = useState("");
  const go = useNavigate();
  const submit = e => {
    e.preventDefault();
    const u = signIn(e.target.email.value.trim(), e.target.password.value);
    if (!u) return setError("Wrong email or password.");
    onLogin(u);
    go(u.role === "admin" ? "/admin" : "/");
  };
  return <form className="panel" onSubmit={submit}>
    <h2>Sign in</h2>
    <input name="email" type="email" placeholder="Email" required />
    <input name="password" type="password" placeholder="Password" required />
    {error && <p>{error}</p>}
    <button className="btn">Sign in</button>
  </form>;
}

export function Admin() {
  const [, setVersion] = useState(0);
  const refresh = () => { persist(); setVersion(v => v + 1); };
  const add = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    products.push({ ...d, id: String(Date.now()), price: Number(d.price), was: 0,
      colors: ["#4f46e5", "#22d3ee"], description: d.name + ", available at the store.",
      seller: products[0].seller });
    e.target.reset();
    refresh();
  };
  const remove = id => {
    if (products.length === 1 || !window.confirm("Delete this listing?")) return;
    products.splice(products.findIndex(p => p.id === id), 1);
    refresh();
  };
  return <>
    <h2>Store admin</h2>
    <form className="panel" onSubmit={add}>
      <input name="brand" placeholder="Brand" required />
      <input name="name" placeholder="Model name" required />
      <input name="price" type="number" min="1" placeholder="Price (ETB)" required />
      <select name="category"><option value="phone">Phone</option><option value="accessory">Accessory</option></select>
      <select name="condition"><option>New</option><option>Used</option></select>
      <button className="btn">Add listing</button>
    </form>
    {products.map(p => <div className="row" key={p.id}>
      <span>{p.brand} {p.name}</span><b>{money(p.price)}</b>
      <button onClick={() => remove(p.id)}>Delete</button>
    </div>)}
  </>;
}