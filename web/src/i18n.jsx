import { extra, applyRules } from "./i18n-extra";
// Amharic localization. Edit the dictionary below to change any wording.
const am = `
Home=መነሻ
Phones=ስልኮች
Accessories=መለዋወጫዎች
Favorites=የተወደዱ
Messages=መልዕክቶች
All chats=ሁሉም ውይይቶች
Sign in=ግባ
Sign out=ውጣ
Create account=መለያ ፍጠር
Already have an account?=መለያ አለዎት?
New here?=አዲስ ነዎት?
Full name=ሙሉ ስም
Email=ኢሜይል
Password=የይለፍ ቃል
Confirm password=የይለፍ ቃል ያረጋግጡ
Passwords do not match.=የይለፍ ቃሎቹ አይመሳሰሉም።
That email is already registered.=ይህ ኢሜይል ቀድሞ ተመዝግቧል።
Wrong email or password.=ኢሜይል ወይም የይለፍ ቃል ተሳስቷል።
Sign out of your account?=ከመለያዎ መውጣት ይፈልጋሉ?
Search phones, accessories=ስልኮችን እና መለዋወጫዎችን ይፈልጉ
Your next phone, one message away.=ቀጣዩ ስልክዎ በአንድ መልዕክት ርቀት ላይ ነው።
New and used phones and genuine accessories.=አዲስ እና ያገለገሉ ስልኮች እንዲሁም ትክክለኛ መለዋወጫዎች።
Explore phones=ስልኮችን ይመልከቱ
Recently added=በቅርብ የተጨመሩ
Discounted=ቅናሽ የተደረገባቸው
Browse here, then contact the seller directly.=እዚህ ይመልከቱ፤ ከዚያ ሻጩን በቀጥታ ያነጋግሩ።
Smartphones=ስማርት ስልኮች
Shop=መደብር
Newest=አዳዲስ
Price: low to high=ዋጋ፦ ከዝቅተኛ ወደ ከፍተኛ
Price: high to low=ዋጋ፦ ከከፍተኛ ወደ ዝቅተኛ
Filters=ማጣሪያዎች
All=ሁሉም
Condition=ሁኔታ
New=አዲስ
Used=ያገለገለ
Sale=ቅናሽ
Max price (ETB)=ከፍተኛ ዋጋ (ብር)
Reset all=ሁሉንም አጽዳ
Apply=ተግብር
Load more=ተጨማሪ አሳይ
Nothing found. Try other filters.=ምንም አልተገኘም። ሌላ ማጣሪያ ይሞክሩ።
Listing not found.=ምርቱ አልተገኘም።
Available=ይገኛል
Contact=ያነጋግሩ፦
Call=ደውል
Chat=አውራ
Telegram=ቴሌግራም
Similar=ተመሳሳይ ምርቶች
Display=ስክሪን
RAM=ራም
Storage=ማከማቻ
Camera=ካሜራ
Battery=ባትሪ
Type=ዓይነት
Connection=ግንኙነት
Feature=ልዩ ባህሪ
Power=ኃይል
Port=ወደብ
Capacity=አቅም
Store Admin=የመደብር አስተዳዳሪ
Dashboard=ዳሽቦርድ
Listings=ምርቶች
Customers=ደንበኞች
Awaiting reply=መልስ የሚጠብቁ
Listed value=የምርቶች ጠቅላላ ዋጋ
Listings by brand=ምርቶች በብራንድ
Needs a reply=መልስ ይፈልጋሉ
You are all caught up.=ሁሉም ምላሽ አግኝተዋል።
Add listing=ምርት ጨምር
Edit listing=ምርት አስተካክል
Brand=ብራንድ
Model name=የሞዴል ስም
Price (ETB)=ዋጋ (ብር)
Category=ምድብ
Phone=ስልክ
phone=ስልክ
Accessory=መለዋወጫ
accessory=መለዋወጫ
Save changes=ለውጦችን አስቀምጥ
Cancel=ሰርዝ
Search listings=ምርቶችን ይፈልጉ
No listings match.=የሚመሳሰል ምርት የለም።
Search by name or last message=በስም ወይም በመልዕክት ይፈልጉ
No chats found.=ውይይት አልተገኘም።
Message the store=ለመደብሩ መልዕክት ይላኩ
You:=እርስዎ፦
Inbox=የገቢ መልዕክቶች
Search customers=ደንበኞችን ይፈልጉ
No customer matches.=የሚመሳሰል ደንበኛ የለም።
No messages yet.=እስካሁን መልዕክት የለም።
Official store chat=የመደብሩ ይፋዊ ውይይት
Type a message=መልዕክት ይጻፉ
Say hello to start the conversation.=ውይይቱን ለመጀመር ሰላም ይበሉ።
Select a conversation to reply.=ለመመለስ ውይይት ይምረጡ።
Ask about price, condition or delivery.=ስለ ዋጋ፣ ሁኔታ ወይም ማድረስ ይጠይቁ።
Back to inbox=ወደ ገቢ መልዕክቶች ተመለስ
Today=ዛሬ
Yesterday=ትናንት
Photo=ፎቶ
`;
const dict = Object.fromEntries(am.trim().split("\n").map(line => line.split("=")));
Object.assign(dict, extra);
const lang = localStorage.getItem("lang") || "en";

export function t(text) {
  if (localStorage.getItem("lang") !== "am") return text;
  const key = text.trim();
  const ruled = applyRules(key);
  if (ruled) return text.replace(key, () => ruled);
  if (dict[key]) return text.replace(key, () => dict[key]);
  return text.replace(/ETB\s?([\d,]+)/g, "$1 ብር").replace(/^Delete (.+)\?$/, "$1 ይሰረዝ?");
}

function translate(node) {
  if (node.nodeType === 3) {
    if (node.parentElement?.closest(".c-text, textarea, script, style")) return;
    const next = t(node.nodeValue);
    if (next !== node.nodeValue) {
      const el = node.parentElement;
      // Keep the English value so filters still work
      if (el?.tagName === "OPTION" && !el.hasAttribute("value")) el.setAttribute("value", node.nodeValue);
      node.nodeValue = next;
    }
  } else if (node.nodeType === 1) {
    for (const attr of ["placeholder", "aria-label"]) {
      const old = node.getAttribute(attr);
      if (old && t(old) !== old) node.setAttribute(attr, t(old));
    }
    node.childNodes.forEach(translate);
  }
}

if (lang === "am") {
  document.documentElement.lang = "am";
  const ask = window.confirm.bind(window);
  window.confirm = message => ask(t(message));
  new MutationObserver(changes => changes.forEach(c => {
    if (c.type === "childList") c.addedNodes.forEach(translate);
    else translate(c.target);
  })).observe(document.body, { subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ["placeholder", "aria-label"] });
  translate(document.body);
}

export function LangButton() {
  const change = () => {
    localStorage.setItem("lang", lang === "am" ? "en" : "am");
    window.location.reload();
  };
  return <button type="button" className="lang-btn" onClick={change}>{lang === "am" ? "English" : "አማርኛ"}</button>;
}
