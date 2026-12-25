import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";

const tabs = ["/admin", "/admin/listings", "/chats", "/admin/exchanges"];

export default function AdminNav({ menu, logout }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const link = ([to, label, Icon]) => <NavLink key={to} to={to} end><Icon size={20} /><span>{label}</span></NavLink>;
  const out = <button type="button" onClick={logout}><LogOut size={20} /><span>Sign out</span></button>;
  return <>
    <nav className="nv-side">
      <strong><img src="/logo.png" alt="" />Yawkal <em>Mobile</em></strong>
      {menu.map(link)}{out}
    </nav>
    <nav className="nv-tabs">
      {menu.filter(m => tabs.includes(m[0])).map(link)}
      <button type="button" className={open ? "on" : ""} onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? <X size={20} /> : <Menu size={20} />}<span>More</span></button>
    </nav>
    {open && <>
      <div className="nv-shade" onClick={() => setOpen(false)} />
      <div className="nv-sheet">{menu.filter(m => !tabs.includes(m[0])).map(link)}{out}</div>
    </>}
  </>;
}
