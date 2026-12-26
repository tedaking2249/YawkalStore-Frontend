import { Repairs } from "./Repairs";
import { Wrench } from "lucide-react";
import { loadFavorites, saveFavorite } from "./dataApi";
import { Trophy } from "lucide-react";
import { LangButton } from "./i18n";
import { useState, useEffect } from "react";
import { Routes, Route, NavLink, Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import { Home as HomeIcon, Smartphone, Headphones, Heart, MessageCircle, Search, LogOut, UserRound, MessagesSquare, Phone } from "lucide-react";
import { Home, Catalog, Favorites } from "./pages";
import { Detail } from "./Detail";
import { Protected } from "./Access";
import { Login, Signup } from "./AuthPages";
import { Chat } from "./Chat";
import { Chats } from "./Chats";
import AdminApp from "./AdminApp";
import { currentUser, signOut } from "./auth";
import { useChats, unread } from "./chatStore";
import "./nav.css";
import { ContactPage, ContactIcons } from "./Contact";

import { Winners } from "./Prizes";
import { MyExchanges } from "./Exchange";
const links = [["/", "Home", HomeIcon], ["/phones", "Phones", Smartphone], ["/winners", "Winners", Trophy], ["/accessories", "Accessories", Headphones], ["/repairs", "Repairs", Wrench]];

export default function App() {
  const [favs, setFavs] = useState(() => {
    try { return JSON.parse(localStorage.getItem("favs")) || []; } catch { return []; }
  });
  const [user, setUser] = useState(currentUser);
  useEffect(() => { loadFavorites(user).then(setFavs); }, [user?.email]);
  const [menu, setMenu] = useState(false);
  const go = useNavigate();
  const { pathname } = useLocation();
  const chats = useChats();
  useEffect(() => setMenu(false), [pathname]);

  const toggle = id => {
    if (!user) return go("/login");
    const next = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
    setFavs(next); saveFavorite(id, next.includes(id)).catch(e => { setFavs(favs); window.alert(e.message); });
  };
  const logout = () => {
    if (!window.confirm("Sign out of your account?")) return;
    signOut(); setUser(null); go("/");
  };
  if (user?.role === "admin") return <AdminApp user={user} logout={logout} />;

  const shared = { favs, toggle };
  const count = user && chats[user.email] ? unread(chats[user.email], "customer") : 0;
  const search = e => { e.preventDefault(); go("/shop?q=" + encodeURIComponent(e.target.q.value)); };
  const item = (to, label, Icon, badge) =>
    <NavLink key={to} to={to} end aria-label={label}><Icon size={20} /><span>{label}</span>{badge > 0 && <i>{badge}</i>}</NavLink>;
  const guard = el => <Protected user={user} roles={["customer"]}>{el}</Protected>;

  return <>
    <header className="n-bar">
      <Link to="/" className="logo"><img className="mark" src="/logo.png" alt="" />Yawkal <b>Mobile</b></Link>
      <nav className="n-links">{links.map(l => item(...l))}{item("/contact", "Contact us", Phone)}</nav>
      <form onSubmit={search} className={pathname === "/chats" ? "n-hide" : ""}><Search size={18} /><input name="q" placeholder="Search phones, accessories" /></form>
      <div className="n-actions"><LangButton />
        <Link className="c-top" to="/contact" aria-label="Contact us"><Phone size={20} /></Link>
        {item("/favorites", "Favorites", Heart, favs.length)}
        {item("/chats", "Messages", MessageCircle, count)}
        {!user ? <>
          <Link className="n-in" to="/login"><UserRound size={18} /> Sign in</Link>
        </> : <div className="n-user">
          <button className="n-avatar" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Account menu">{user.name[0]}</button>
          {menu && <>
            <div className="n-shade" onClick={() => setMenu(false)} />
            <div className="n-menu">
              <b>{user.name}</b><small>{user.email}</small>
              <Link to="/favorites"><Heart size={17} /> Favorites</Link>
              <Link to="/exchange"><Smartphone size={17} /> My exchanges</Link>
              <Link to="/chats"><MessagesSquare size={17} /> All chats</Link>
              <button onClick={logout}><LogOut size={17} /> Sign out</button>
            </div>
          </>}
        </div>}
      </div>
    </header>
    <main>
      <Routes>
        <Route path="/" element={<Home {...shared} />} />
        <Route path="/shop" element={<Catalog key="all" {...shared} />} />
        <Route path="/phones" element={<Catalog key="phone" category="phone" {...shared} />} />
        <Route path="/accessories" element={<Catalog key="acc" category="accessory" {...shared} />} />
        <Route path="/product/:id" element={<Detail {...shared} />} />
        <Route path="/favorites" element={guard(<Favorites {...shared} />)} />
        <Route path="/chats" element={guard(<Chats key={user?.email} user={user} />)} />
        <Route path="/chat" element={guard(<Chat key={user?.email} user={user} />)} />
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="/signup" element={<Signup onLogin={setUser} />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/winners" element={<Winners />} />
        <Route path="/exchange" element={guard(<MyExchanges user={user} />)} />
        <Route path="/repairs" element={<Protected user={user} roles={["customer"]}><Repairs /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
    <footer>Browse here, then contact the seller directly.
      <ContactIcons /><Link to="/contact">Contact us</Link></footer>
    <nav className="bottom">{links.map(l => item(...l))}{item("/favorites", "Favorites", Heart, favs.length)}{item("/chats", "Messages", MessageCircle, count)}</nav>
  </>;
}