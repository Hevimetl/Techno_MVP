import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Contrast, Languages, RotateCcw, Sparkles } from "lucide-react";
import { useStore } from "@/data/StoreContext";
import { ProfileImageEditor } from "@/components/Shared";

export default function SettingsPage() {
  const { state, updateSettings, resetDemo } = useStore();
  const navigate = useNavigate();
  const [resetNotice, setResetNotice] = useState("");

  const reset = () => {
    resetDemo();
    setResetNotice("Demo data reset.");
    navigate("/");
  };

  return (
    <div className="page narrow settings-page">
      <div className="page-heading">
        <div><span className="eyebrow">Your preferences</span><h1>Settings</h1><p>Personalize this static showcase and control demo data.</p></div>
      </div>
      <section className="content-card">
        <h2>Profile picture</h2>
        <ProfileImageEditor />
      </section>
      <section className="content-card settings-section">
        <h2><Bell size={19} /> Notifications</h2>
        <label className="setting-row">
          <span><strong>Booking updates</strong><small>Mock alerts for requests, acceptances and completions</small></span>
          <input type="checkbox" checked={state.settings.notifications} onChange={(event) => updateSettings({ notifications: event.target.checked })} />
        </label>
      </section>
      <section className="content-card settings-section">
        <h2><Languages size={19} /> Language & timezone</h2>
        <div className="settings-grid">
          <label>Language<select value={state.settings.language} onChange={(event) => updateSettings({ language: event.target.value as "English" | "Filipino" })}><option>English</option><option>Filipino</option></select></label>
          <label>Timezone<select value={state.settings.timezone} onChange={(event) => updateSettings({ timezone: event.target.value as "Asia/Manila" | "Asia/Singapore" })}><option value="Asia/Manila">Asia / Manila</option><option value="Asia/Singapore">Asia / Singapore</option></select></label>
        </div>
      </section>
      <section className="content-card settings-section">
        <h2><Contrast size={19} /> Accessibility</h2>
        <label className="setting-row"><span><strong>Reduced motion</strong><small>Minimize non-essential transitions</small></span><input type="checkbox" checked={state.settings.reducedMotion} onChange={(event) => updateSettings({ reducedMotion: event.target.checked })} /></label>
        <label className="setting-row"><span><strong>High contrast</strong><small>Increase borders and text contrast</small></span><input type="checkbox" checked={state.settings.highContrast} onChange={(event) => updateSettings({ highContrast: event.target.checked })} /></label>
      </section>
      <section className="content-card settings-section privacy-card">
        <h2><Sparkles size={19} /> Privacy & demo mode</h2>
        <p>All changes are stored only in this browser. Reset restores the original sample accounts and conversations.</p>
        <button className="button button-secondary" onClick={reset}><RotateCcw size={16} /> Reset Demo Data</button>
        {resetNotice && <small role="status">{resetNotice}</small>}
      </section>
    </div>
  );
}
