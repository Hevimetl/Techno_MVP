import { useState, type FormEvent } from "react";
import { Check, Clock3, MapPin, Users, Wallet, X } from "lucide-react";
import { useStore } from "@/data/StoreContext";
import { bookingTimeRange, formatCurrency } from "@/data/helpers";
import { ProfileAvatar, ProfileImageEditor, StatusBadge } from "@/components/Shared";
import { DAY_NAMES } from "@/data/mockDatabase";
import type { Booking } from "@/types";

export function ProviderDashboard() {
  const { state, currentUser, updateBooking } = useStore();
  const bookings = state.bookings.filter((booking) => booking.providerId === currentUser?.id);
  const pending = bookings.filter((booking) => booking.status === "pending");
  const accepted = bookings.filter((booking) => booking.status === "accepted");
  const revenue = bookings.filter((booking) => booking.status === "completed").reduce((sum, booking) => sum + booking.totalAmount, 0);
  return (
    <div className="page">
      <section className="welcome"><div><span className="eyebrow">{currentUser?.role === "tutor" ? "Learning support workspace" : "Caregiving workspace"}</span><h1>Hello, {currentUser?.name.split(" ")[0]}.</h1><p>{currentUser?.role === "tutor" ? "Plan meaningful learning sessions and track progress." : "Keep routines calm, safe and consistent for every child."}</p></div></section>
      <div className="stat-grid">
        <article><Clock3 /><span><strong>{pending.length}</strong><small>Pending requests</small></span></article>
        <article><Users /><span><strong>{accepted.length}</strong><small>Upcoming sessions</small></span></article>
        <article><Wallet /><span><strong>{formatCurrency(revenue)}</strong><small>Completed earnings</small></span></article>
      </div>
      {currentUser?.role === "tutor" ? (
        <section className="focus-grid">
          <article><strong>Subjects</strong><p>{currentUser.subjects?.join(" · ") ?? "Reading, math and confidence-building"}</p></article>
          <article><strong>IEP / accommodations</strong><p>{currentUser.accommodationNotes ?? "Add accommodations to your profile."}</p></article>
          <article><strong>Session plan</strong><p>{currentUser.sessionPlan ?? "Warm-up, guided practice, creative activity and reflection."}</p></article>
          <article><strong>Lesson milestones</strong><p>{currentUser.lessonMilestones?.join(" · ") ?? "Add milestones to your profile."}</p></article>
        </section>
      ) : (
        <section className="focus-grid">
          <article><strong>Care routine</strong><p>{currentUser?.careRoutine ?? "Arrival check-in, play, meals, rest and a warm handover."}</p></article>
          <article><strong>Safety notes</strong><p>{currentUser?.safetyNotes ?? "Keep emergency contacts and allergies current."}</p></article>
          <article><strong>Daily check-in</strong><p>Confirm meals, sleep, medication and any family updates.</p></article>
          <article><strong>Handover</strong><p>Share a concise end-of-session summary with the family.</p></article>
        </section>
      )}
      <section className="section"><div className="section-heading"><div><h2>Request queue</h2><p>Respond to families quickly</p></div></div><div className="request-list">{pending.length ? pending.map((booking) => {
        const parent = state.accounts.find((account) => account.id === booking.parentId);
        return parent && <article key={booking.id}><ProfileAvatar account={parent} size={52} /><div><strong>{parent.name}</strong><span>{booking.dateLabel} · {bookingTimeRange(booking)}</span><small>{booking.notes}</small></div><button className="button button-primary button-small" onClick={() => updateBooking(booking.id, { status: "accepted" })}><Check size={16} /> Accept</button></article>;
      }) : <p className="empty-state">No pending requests. You’re all caught up.</p>}</div></section>
    </div>
  );
}

export function ProviderBookings() {
  const { state, currentUser, updateBooking } = useStore();
  const [filter, setFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const bookings = state.bookings.filter((booking) => booking.providerId === currentUser?.id);
  const filtered = bookings.filter((booking) => filter === "all" || booking.status === filter);
  return (
    <div className="page">
      <div className="page-heading"><div><span className="eyebrow">Schedule management</span><h1>Bookings & requests</h1><p>Accept requests and mark completed sessions.</p></div></div>
      <div className="tabs status-pills">{["all", "pending", "accepted", "completed"].map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div>
      <div className="booking-list">{filtered.map((booking) => {
        const parent = state.accounts.find((account) => account.id === booking.parentId);
        return parent && <article className="booking-row clickable" key={booking.id} onClick={() => setSelectedBooking(booking)}><ProfileAvatar account={parent} size={54} /><div className="booking-info"><strong>{parent.name}</strong><span>{booking.dateLabel} · {bookingTimeRange(booking)}</span><small>{booking.location}</small></div><StatusBadge status={booking.status} /><button className="button button-small" onClick={(event) => { event.stopPropagation(); setSelectedBooking(booking); }}>View details</button></article>;
      })}</div>
      {selectedBooking && (
        <div className="drawer-backdrop" onClick={() => setSelectedBooking(null)}>
          <aside className="detail-drawer" onClick={(event) => event.stopPropagation()}>
            <button className="icon-button drawer-close" onClick={() => setSelectedBooking(null)} aria-label="Close details"><X size={18} /></button>
            <span className="eyebrow">Request details</span>
            <h2>{selectedBooking.dateLabel}</h2>
            <StatusBadge status={selectedBooking.status} />
            <div className="drawer-details">
              <p><Clock3 size={17} /> {bookingTimeRange(selectedBooking)}</p>
              <p><MapPin size={17} /> {selectedBooking.location}</p>
              <p><Wallet size={17} /> {formatCurrency(selectedBooking.totalAmount)}</p>
            </div>
            <h3>Family notes</h3>
            <p>{selectedBooking.notes}</p>
            {selectedBooking.status === "pending" && <button className="button button-primary" onClick={() => { updateBooking(selectedBooking.id, { status: "accepted" }); setSelectedBooking({ ...selectedBooking, status: "accepted" }); }}><Check size={16} /> Accept request</button>}
            {selectedBooking.status === "accepted" && <button className="button button-primary" onClick={() => { updateBooking(selectedBooking.id, { status: "completed" }); setSelectedBooking({ ...selectedBooking, status: "completed" }); }}>Mark complete</button>}
          </aside>
        </div>
      )}
    </div>
  );
}

export function ProviderProfile() {
  const { currentUser, updateProfile } = useStore();
  const [saved, setSaved] = useState(false);
  if (!currentUser) return null;
  const availability = currentUser.availability;
  const updateAvailability = (day: (typeof DAY_NAMES)[number], patch: { enabled?: boolean; from?: string; to?: string }) => {
    if (!availability) return;
    updateProfile({ availability: { ...availability, [day]: { ...availability[day], ...patch } } });
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const common = { headline: String(data.get("headline")), bio: String(data.get("bio")), rate: Number(data.get("rate")) };
    if (currentUser.role === "tutor") {
      updateProfile({
        ...common,
        subjects: String(data.get("subjects")).split(",").map((item) => item.trim()).filter(Boolean),
        accommodationNotes: String(data.get("accommodationNotes")),
        sessionPlan: String(data.get("sessionPlan")),
        lessonMilestones: String(data.get("lessonMilestones")).split(",").map((item) => item.trim()).filter(Boolean),
      });
    } else {
      updateProfile({
        ...common,
        careRoutine: String(data.get("careRoutine")),
        safetyNotes: String(data.get("safetyNotes")),
      });
    }
    setSaved(true);
  };
  return (
    <div className="page narrow">
      <div className="page-heading"><div><span className="eyebrow">Public profile</span><h1>Profile & availability</h1><p>Help families understand how you care.</p></div></div>
      <form className="content-card form-grid" onSubmit={submit}>
        <div className="profile-summary full"><ProfileImageEditor /><div><strong>{currentUser.name}</strong><span>{currentUser.verified ? "Verified provider" : "Pending verification"}</span></div></div>
        <label className="full">Headline<input name="headline" defaultValue={currentUser.headline} /></label>
        <label className="full">Bio<textarea name="bio" defaultValue={currentUser.bio} /></label>
        <label>Hourly rate<input name="rate" type="number" defaultValue={currentUser.rate} /></label>
        {currentUser.role === "tutor" ? (
          <>
            <label className="full">Subjects<input name="subjects" defaultValue={currentUser.subjects?.join(", ")} /></label>
            <label className="full">IEP / accommodation notes<textarea name="accommodationNotes" defaultValue={currentUser.accommodationNotes} /></label>
            <label className="full">Session plan<textarea name="sessionPlan" defaultValue={currentUser.sessionPlan} /></label>
            <label className="full">Lesson milestones<input name="lessonMilestones" defaultValue={currentUser.lessonMilestones?.join(", ")} /></label>
          </>
        ) : (
          <>
            <label className="full">Care routine<textarea name="careRoutine" defaultValue={currentUser.careRoutine} /></label>
            <label className="full">Safety notes<textarea name="safetyNotes" defaultValue={currentUser.safetyNotes} /></label>
          </>
        )}
        {availability && (
          <section className="availability-editor full">
            <h2>Weekly availability</h2>
            <p>Click a day to toggle it, then adjust the time range.</p>
            <div className="availability-grid">
              {DAY_NAMES.map((day) => {
                const slot = availability[day];
                return (
                  <article key={day} className={slot.enabled ? "enabled" : ""}>
                    <button type="button" aria-pressed={slot.enabled} onClick={() => updateAvailability(day, { enabled: !slot.enabled })}>{day.slice(0, 3)}</button>
                    <input type="time" value={slot.from} disabled={!slot.enabled} onChange={(event) => updateAvailability(day, { from: event.target.value })} />
                    <span>–</span>
                    <input type="time" value={slot.to} disabled={!slot.enabled} onChange={(event) => updateAvailability(day, { to: event.target.value })} />
                  </article>
                );
              })}
            </div>
          </section>
        )}
        <button className="button button-primary" type="submit">{saved ? "Saved!" : "Save changes"}</button>
      </form>
    </div>
  );
}
