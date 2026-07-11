import {Bot, LockKeyhole, Mail, UserRound} from "lucide-react";
import {useState} from "react";
import {useAuth} from "../auth/AuthContext";

export default function AuthPage() {
  const {login, register} = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({email:"", password:"", full_name:""});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try { mode === "login" ? await login(form) : await register(form); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-shell">
    <section className="auth-card">
      <div className="auth-brand"><span><Bot size={25}/></span><div><strong>LocalSupport AI</strong><small>Secure technical assistance</small></div></div>
      <div className="auth-copy"><p>LOCAL RAG AI STUDIO</p><h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1><span>Access grounded technical support, saved conversations, and your knowledge workspace.</span></div>
      <form onSubmit={submit}>
        {mode === "register" && <label><span>Full name</span><div><UserRound size={17}/><input required value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/></div></label>}
        <label><span>Email</span><div><Mail size={17}/><input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div></label>
        <label><span>Password</span><div><LockKeyhole size={17}/><input type="password" minLength={8} required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></div></label>
        {error && <div className="auth-error">{error}</div>}
        <button disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <button className="auth-switch" onClick={()=>setMode(mode === "login" ? "register" : "login")}>{mode === "login" ? "New here? Create an account" : "Already have an account? Sign in"}</button>
    </section>
  </main>;
}
