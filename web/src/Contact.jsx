import { Link } from "react-router-dom";
import { MessagesSquare, Phone, Send, MessageCircle, Music2 } from "lucide-react";
import { contact } from "../../core/contact";
import "./contact.css";

export const channels = [
  { id: "call", label: "Call", value: contact.phone, href: contact.tel, Icon: Phone },
  { id: "telegram", label: "Telegram", value: "@madot1234", href: contact.telegram, Icon: Send },
  { id: "whatsapp", label: "WhatsApp", value: "+251946366666", href: contact.whatsapp, Icon: MessageCircle },
  { id: "tiktok", label: "TikTok", value: "@yawkalmobile", href: contact.tiktok, Icon: Music2 }
];
const outside = href => href.startsWith("tel:") ? {} : { target: "_blank", rel: "noreferrer" };

export const ContactIcons = () => <div className="ct-row">{channels.map(({ id, label, href, Icon }) =>
  <a key={id} className={"ct-icon " + id} href={href} aria-label={label} title={label} {...outside(href)}><Icon size={20} /></a>)}</div>;

export function ContactPage() {
  return <section className="ct-page">
    <h2>Contact us</h2>
    <p>Choose the app you like and message us.</p>
    <div className="ct-grid">
      <Link className="ct-card" to="/chat"><span className="ct-icon ct-msg"><MessagesSquare size={26} /></span><b>Chat</b><small>Yawkal Mobile</small></Link>{channels.map(({ id, label, value, href, Icon }) =>
      <a key={id} className="ct-card" href={href} {...outside(href)}>
        <span className={"ct-icon " + id}><Icon size={26} /></span><b>{label}</b><small>{value}</small>
      </a>)}</div>
  </section>;
}
