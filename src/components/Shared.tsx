import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
} from "lucide-react";
import { useStore } from "@/data/StoreContext";
import { averageRating, formatCurrency, getInitials } from "@/data/helpers";
import { DEMO_ACCOUNTS, ROLE_HOME } from "@/data/mockDatabase";
import type { Account, Role } from "@/types";

export function DemoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className="demo-badge">
      <Sparkles size={13} />
      {compact ? "Demo" : "Showcase / Demo Mode"}
    </span>
  );
}

export function ProfileAvatar({ account, size = 44 }: { account: Account; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size }}>
      <img src={account.avatar} alt="" onError={(event) => {
        event.currentTarget.style.display = "none";
        event.currentTarget.parentElement?.classList.add("avatar-fallback");
      }} />
      <span>{getInitials(account.name)}</span>
    </span>
  );
}

const PRESET_AVATARS = [
  "/assets/avatars/maria.svg",
  "/assets/avatars/anna.svg",
  "/assets/avatars/james.svg",
  "/assets/avatars/natasha.svg",
  "/assets/avatars/wanda.svg",
  "/assets/avatars/clark.svg",
  "/assets/avatars/grace.svg",
  "/assets/avatars/peter.svg",
];

export function ProfileImageEditor() {
  const { currentUser, updateProfile } = useStore();
  const [status, setStatus] = useState("");
  if (!currentUser) return null;

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus("Please choose an image file.");
      return;
    }
    if (file.size > 2_500_000) {
      setStatus("Please choose an image smaller than 2.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateProfile({ avatar: reader.result });
        setStatus("Profile picture updated.");
      }
    };
    reader.onerror = () => setStatus("That image could not be read.");
    reader.readAsDataURL(file);
  };

  const resetAvatar = () => {
    const fallback = currentUser.role === "parent"
      ? "/assets/avatars/newuser.svg"
      : "/assets/avatars/newuser2.svg";
    updateProfile({ avatar: fallback });
    setStatus("Profile picture reset.");
  };

  return (
    <div className="avatar-editor">
      <ProfileAvatar account={currentUser} size={82} />
      <div className="avatar-editor__controls">
        <label className="button button-secondary button-small upload-button">
          <Upload size={16} /> Upload image
          <input type="file" accept="image/*" onChange={chooseFile} />
        </label>
        <button type="button" className="text-button" onClick={resetAvatar}>Remove / Reset</button>
        <div className="preset-avatars" aria-label="Preset avatars">
          {PRESET_AVATARS.map((avatar) => (
            <button type="button" key={avatar} onClick={() => { updateProfile({ avatar }); setStatus("Preset selected."); }} aria-label="Choose preset avatar">
              <img src={avatar} alt="" />
            </button>
          ))}
        </div>
        {status && <small role="status">{status}</small>}
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`status status-${status}`}>{status}</span>;
}

export function ProviderCard({ account, favorite, onFavorite }: {
  account: Account;
  favorite?: boolean;
  onFavorite?: () => void;
}) {
  const rating = averageRating(account);
  return (
    <article className="provider-card">
      <div className="provider-card__top">
        <ProfileAvatar account={account} size={64} />
        {onFavorite && (
          <button className={`icon-button ${favorite ? "is-favorite" : ""}`} onClick={onFavorite} aria-label="Toggle favorite">
            <Heart size={19} fill={favorite ? "currentColor" : "none"} />
          </button>
        )}
      </div>
      <div className="provider-card__heading">
        <div>
          <h3>{account.name}</h3>
          <p>{account.headline}</p>
        </div>
        {account.verified && <ShieldCheck size={18} aria-label="Verified" />}
      </div>
      <div className="meta-row">
        <span>★ {rating || "New"}</span>
        <span>{account.distanceKm?.toFixed(1)} km away</span>
        <span>{account.completedJobs ?? 0} jobs</span>
      </div>
      <div className="skill-list">
        {(account.skills ?? []).slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}
      </div>
      <div className="provider-card__footer">
        <strong>{formatCurrency(account.rate ?? 0)}<small>/hr</small></strong>
        <Link className="button button-small" to={`/providers/${account.id}`}>View profile</Link>
      </div>
    </article>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { currentUser, state, logout, switchRole } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const role = currentUser?.role;
  const roleOptions = useMemo(() => DEMO_ACCOUNTS.filter((entry) => entry.role !== "admin"), []);

  useEffect(() => {
    document.documentElement.classList.toggle("reduced-motion", state.settings.reducedMotion);
    document.documentElement.classList.toggle("high-contrast", state.settings.highContrast);
  }, [state.settings.reducedMotion, state.settings.highContrast]);

  const handleRole = (nextRole: Role) => {
    switchRole(nextRole);
    navigate(ROLE_HOME[nextRole]);
  };

  if (!currentUser) return <>{children}</>;

  const parentLinks = [
    { to: "/user/home", label: "Home", icon: LayoutDashboard },
    { to: "/user/search", label: "Find care", icon: Search },
    { to: "/user/bookings", label: "Bookings", icon: CalendarDays },
    { to: "/user/messages", label: "Messages", icon: MessageCircle },
  ];
  const providerLinks = [
    { to: "/provider/home", label: "Dashboard", icon: LayoutDashboard },
    { to: "/provider/bookings", label: "Requests", icon: CalendarDays },
    { to: "/provider/profile", label: "Profile", icon: Settings },
  ];
  const links = role === "parent" ? parentLinks : role === "admin" ? [] : providerLinks;

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to={ROLE_HOME[currentUser.role]}>
          <img src="/assets/Hirayag_Logo.png" alt="" />
          <span>Hirayag</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => isActive ? "active" : ""}>
              <Icon size={17} /> {label}
            </NavLink>
          ))}
          {role === "admin" && <NavLink to="/admin" className="active"><ShieldCheck size={17} /> Admin</NavLink>}
        </nav>
        <div className="topbar-actions">
          <DemoBadge compact />
          <select aria-label="Switch demo role" value={role} onChange={(event) => handleRole(event.target.value as Role)}>
            {roleOptions.map((entry) => <option key={entry.role} value={entry.role}>{entry.role === "parent" ? "Parent" : entry.role === "caregiver" ? "Caregiver" : "Tutor"}</option>)}
            {role === "admin" && <option value="admin">Admin</option>}
          </select>
          <button className="profile-menu" onClick={() => navigate(role === "admin" ? "/admin" : role === "parent" ? "/user/profile" : "/provider/profile")}>
            <ProfileAvatar account={currentUser} size={34} />
            <span>{currentUser.name.split(" ")[0]}</span>
          </button>
          <button className="icon-button" onClick={() => navigate("/settings")} aria-label="Settings"><Settings size={18} /></button>
          <button className="icon-button" onClick={() => { logout(); navigate("/"); }} aria-label="Log out"><LogOut size={18} /></button>
        </div>
      </header>
      <main className={location.pathname === "/user/home" ? "main main-wide" : "main"}>{children}</main>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => isActive ? "active" : ""}>
            <Icon size={20} /><span>{label}</span>
          </NavLink>
        ))}
        {role === "parent" && <NavLink to="/user/profile" className={({ isActive }) => isActive ? "active" : ""}><UserRound size={20} /><span>Profile</span></NavLink>}
      </nav>
      <span className="sr-only">{state.accounts.length} demo accounts loaded</span>
    </div>
  );
}
