import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { useStore } from "@/data/StoreContext";
import { DEMO_ACCOUNTS, ROLE_HOME } from "@/data/mockDatabase";

export default function Login() {
  const { login } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  const enter = (accountId: string, guest = false) => {
    login(accountId, guest);
    const account = DEMO_ACCOUNTS.find((entry) => entry.accountId === accountId);
    navigate(account ? ROLE_HOME[account.role] : "/user/home");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    enter("parent-maria");
  };

  return (
    <main className="login-page">
      <section className="login-hero">
        <div className="login-brand">
          <img src="/assets/Hirayag_Logo.png" alt="Hirayag" />
          <span>Hirayag</span>
        </div>
        <div className="login-hero__copy">
          <h1>Care that understands every child.</h1>
          <p>Warm, trusted support for every family.</p>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <span className="demo-badge"><Sparkles size={13} /> Showcase / Demo Mode</span>
          <h2>Welcome to Hirayag</h2>
          <p>Choose a role to explore a fully interactive sample workspace.</p>
          <form onSubmit={submit}>
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            <button className="button button-primary" type="submit">Continue with demo account <ArrowRight size={17} /></button>
          </form>
          <div className="divider"><span>or jump straight in</span></div>
          <div className="demo-role-grid">
            {DEMO_ACCOUNTS.map((entry) => (
              <button key={entry.accountId} onClick={() => enter(entry.accountId)}>
                <span className={`role-dot role-${entry.role}`} />
                <span><strong>{entry.role === "parent" ? "Parent / Guardian" : entry.role === "caregiver" ? "Caregiver / Nanny" : entry.role === "tutor" ? "Tutor" : "Administrator"}</strong><small>{entry.tagline}</small></span>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
          <button className="guest-button" onClick={() => enter("parent-maria", true)}>Continue as Guest <ArrowRight size={16} /></button>
          <p className="privacy-note">No sign-up, backend, or real personal data required.</p>
        </div>
      </section>
    </main>
  );
}
