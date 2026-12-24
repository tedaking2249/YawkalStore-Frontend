import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { signIn, signUp } from "./auth";
import "./authpages.css";

function Field({ label, children, ...input }) {
  return <label className="au-label">{label}<span className="au-field">
    <input required {...input} />{children}</span></label>;
}

function AuthForm({ signup, onLogin }) {
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const go = useNavigate();
  const submit = async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (signup && d.password !== d.confirm) return setError("Passwords do not match.");
    const u = signup ? await signUp(d.name.trim(), d.email.trim(), d.password)
      : await signIn(d.email.trim(), d.password);
    if (!u) return setError(signup ? "That email is already registered." : "Wrong email or password.");
    onLogin(u);
    go(u.role === "admin" ? "/admin" : "/");
  };
  const type = show ? "text" : "password";
  return <div className="au-page">
    <form className="au-card" onSubmit={submit}>
      <h2>{signup ? "Create account" : "Sign in"}</h2>
      {signup && <Field label="Full name" name="name" autoComplete="name" />}
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field label="Password" name="password" type={type} minLength={signup ? 8 : undefined}
        autoComplete={signup ? "new-password" : "current-password"}>
        <button type="button" onClick={() => setShow(!show)} aria-label="Show password">
          {show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </Field>
      {signup && <Field label="Confirm password" name="confirm" type={type} autoComplete="new-password" />}
      {error && <p className="au-error" role="alert">{error}</p>}
      <button className="btn au-submit">{signup ? "Create account" : "Sign in"}</button>
      <p className="au-switch">{signup ? "Already have an account? " : "New here? "}
        <Link to={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create account"}</Link></p>
    </form>
  </div>;
}

export const Login = p => <AuthForm key="login" {...p} />;
export const Signup = p => <AuthForm key="signup" signup {...p} />;