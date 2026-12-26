// Friendly checks on every form, before anything is sent
function check(el) {
  if (!el.willValidate || el.type === "file") return;
  const value = el.value.trim();
  let message = "";
  if (el.required && el.value && !value) message = "This field cannot be only spaces.";
  else if (el.name === "name" && el.autocomplete === "name" && value && !/^[\p{L}\p{M} .'-]{2,60}$/u.test(value))
    message = "Enter your name using 2 to 60 letters.";
  else if (el.autocomplete === "new-password" && el.name === "password" && value && !(value.length >= 8 && /\p{L}/u.test(value) && /\d/.test(value)))
    message = "Use at least 8 characters with a letter and a number.";
  else if (el.name === "price" && value && !(Number.isInteger(Number(value)) && value >= 1 && value <= 10000000))
    message = "Enter a whole price from 1 to 10,000,000.";
  else if (el.name === "phone" && value && !/^(\+251|0)[79]\d{8}$/.test(value.replace(/[\s-]/g, "")))
    message = "Enter a phone number like 0912345678.";
  el.setCustomValidity(message);
}
const fields = "input, textarea";
document.addEventListener("input", e => e.target.matches(fields) && check(e.target), true);
document.addEventListener("focusin", e => {
  if (!e.target.matches(fields)) return;
  if (!e.target.maxLength || e.target.maxLength < 0) e.target.maxLength = e.target.tagName === "TEXTAREA" ? 1000 : 120;
});
document.addEventListener("click", e => e.target.closest("button")?.form?.querySelectorAll(fields).forEach(check), true);
