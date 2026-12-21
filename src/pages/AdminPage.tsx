import { useStore } from "@/data/StoreContext";
import { formatCurrency } from "@/data/helpers";
import { ProfileAvatar, StatusBadge } from "@/components/Shared";
import { ShieldCheck, Users, Wallet } from "lucide-react";

export default function AdminPage() {
  const { state, toggleAccountStatus, setProviderVerification } = useStore();
  const providers = state.accounts.filter((account) => account.role === "caregiver" || account.role === "tutor");
  const parents = state.accounts.filter((account) => account.role === "parent");
  const bookings = state.bookings;
  const revenue = bookings.filter((booking) => booking.status === "completed").reduce((sum, booking) => sum + booking.totalAmount, 0);
  return (
    <div className="page">
      <section className="welcome"><div><span className="eyebrow">Operations overview</span><h1>Admin dashboard</h1><p>Monitor the marketplace and keep every account safe.</p></div></section>
      <div className="stat-grid">
        <article><Users /><span><strong>{parents.length}</strong><small>Family accounts</small></span></article>
        <article><ShieldCheck /><span><strong>{providers.length}</strong><small>Provider accounts</small></span></article>
        <article><Wallet /><span><strong>{formatCurrency(revenue)}</strong><small>Completed volume</small></span></article>
      </div>
      <section className="section"><div className="section-heading"><div><h2>Provider verification</h2><p>Review account status and verification</p></div></div><div className="admin-table">{providers.map((provider) => <article key={provider.id}><ProfileAvatar account={provider} size={46} /><div><strong>{provider.name}</strong><span>{provider.providerType} · {provider.email}</span></div><StatusBadge status={provider.status} /><button className="button button-small" onClick={() => setProviderVerification(provider.id, provider.status === "active" ? "suspended" : "active")}>{provider.status === "active" ? "Suspend" : "Verify"}</button></article>)}</div></section>
      <section className="section"><div className="section-heading"><div><h2>Account controls</h2><p>Manage family and provider access</p></div></div><div className="admin-table">{state.accounts.filter((account) => account.role !== "admin").map((account) => <article key={account.id}><ProfileAvatar account={account} size={46} /><div><strong>{account.name}</strong><span>{account.role} · joined {account.joinedAt.slice(0, 10)}</span></div><StatusBadge status={account.status} /><button className="button button-small button-secondary" onClick={() => toggleAccountStatus(account.id)}>{account.status === "suspended" ? "Reactivate" : "Suspend"}</button></article>)}</div></section>
    </div>
  );
}
