import AdminApp from "./AdminApp";
import { Chats } from "./Chats";
import { Chat } from "./Chat";
import { currentUser, signOut } from "./auth";
import { Protected, Admin } from "./Access";
import { Login, Signup } from "./AuthPages";
import { useState } from "react";
import { Routes, Route, NavLink, Link, useNavigate } from "react-router-dom";
import { Home as HomeIcon, Grid2x2, Heart, Headphones, Search } from "lucide-react";
import { Home, Catalog, Detail, Favorites } from "./pages";

const links = [["/", "Home", HomeIcon], ["/phones", "Phones", Grid2x2],
  ["/accessories", "Accessories", Headphones], ["/favorites", "Favorites", Heart]];

export default function App() {
  const [favs, setFavs] = useState(() => {
    try { return JSON.parse(localStorage.getItem("favs")) || []; } catch { return []; }
  });
  const toggle = id => {
    if (!currentUser()) return go("/login");
    const next = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
    setFavs(next); localStorage.setItem("favs", JSON.stringify(next));
  };
  const go = useNavigate();
  const [user, setUser] = useState(currentUser);
  const logout = () => { signOut(); setUser(null); go("/"); };
  const search = e => { e.preventDefault(); go("/shop?q=" + encodeURIComponent(e.target.q.value)); };
  const shared = { favs, toggle };
  const nav = links.map(([to, label, Icon]) =>
    <NavLink key={to} to={to} end><Icon size={20} /><span>{label}</span></NavLink>);
  if (user?.role === "admin") return <AdminApp user={user} logout={logout} />;
  return <>
    <header>
      <Link to="/" className="logo">Mobile<b>Market</b></Link>
      <form onSubmit={search}><Search size={18} /><input name="q" placeholder="Search phones, accessories" /></form>
      <nav className="top">{nav}</nav>
      {user && <Link to="/chat">Messages</Link>}
      {user && <Link to="/chats">All chats</Link>}
      {user?.role === "admin" && <Link to="/admin">Admin</Link>}
      {user ? <button onClick={logout}>Sign out</button> : <Link to="/login">Sign in</Link>}
    </header>
    <main>
      <Routes>
        <Route path="/" element={<Home {...shared} />} />
        <Route path="/shop" element={<Catalog key="all" {...shared} />} />
        <Route path="/phones" element={<Catalog key="phone" category="phone" {...shared} />} />
        <Route path="/accessories" element={<Catalog key="acc" category="accessory" {...shared} />} />
        <Route path="/product/:id" element={<Detail {...shared} />} />
        <Route path="/favorites" element={<Protected user={user} roles={["customer", "admin"]}><Favorites {...shared} /></Protected>} />
        <Route path="/chats" element={<Protected user={user} roles={["customer", "admin"]}><Chats key={user?.email} user={user} /></Protected>} />
        <Route path="/chat" element={<Protected user={user} roles={["customer", "admin"]}><Chat key={user?.email} user={user} /></Protected>} />
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="/signup" element={<Signup onLogin={setUser} />} />
        <Route path="/admin" element={<Protected user={user} roles={["admin"]}><Admin /></Protected>} />
      </Routes>
    </main>
    <footer>Browse here, then contact the seller directly.</footer>
    <nav className="bottom">{nav}</nav>
  </>;
}