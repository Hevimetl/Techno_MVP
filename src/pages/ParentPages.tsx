import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Calendar, CheckCircle2, Heart, MapPin, MessageCircle, Search, Star } from "lucide-react";
import { useStore } from "@/data/StoreContext";
import { averageRating, bookingTimeRange, formatCurrency, formatDateMedium, formatDateShort, formatRelativeDay, formatTimeLabel, roleSubtitle } from "@/data/helpers";
import { ProfileImageEditor, ProviderCard, ProfileAvatar, StatusBadge } from "@/components/Shared";
import type { Booking } from "@/types";

export function ParentHome() {
  const { state, currentUser, toggleFavorite } = useStore();
  const providers = state.accounts.filter((account) => account.role === "caregiver" || account.role === "tutor");
  const favorites = currentUser ? state.favorites[currentUser.id] ?? [] : [];
  const bookings = state.bookings.filter((booking) => booking.parentId === currentUser?.id);
  const upcoming = bookings.find((booking) => booking.status === "accepted");
  return (
    <div className="page">
      <section className="welcome">
        <div>
          <span className="eyebrow">Good morning</span>
          <h1>Welcome back, {currentUser?.name.split(" ")[0]}.</h1>
          <p>Thoughtful care is just a few clicks away.</p>
        </div>
        <Link className="button button-primary" to="/user/search"><Search size={17} /> Find care</Link>
      </section>
      {upcoming && <UpcomingCard booking={upcoming} />}
      <section className="section">
        <div className="section-heading"><div><h2>Recommended near you</h2><p>Trusted, verified local providers</p></div><Link to="/user/search">See all</Link></div>
        <div className="card-grid">
          {providers.slice(0, 3).map((provider) => <ProviderCard key={provider.id} account={provider} favorite={favorites.includes(provider.id)} onFavorite={() => toggleFavorite(provider.id)} />)}
        </div>
      </section>
      <section className="quick-grid">
        <Link to="/user/bookings" className="quick-card"><Calendar /><span><strong>Your bookings</strong><small>Review upcoming and past sessions</small></span></Link>
        <Link to="/user/messages" className="quick-card"><MessageCircle /><span><strong>Messages</strong><small>Keep in touch with your care team</small></span></Link>
        <Link to="/user/profile" className="quick-card"><Heart /><span><strong>Family profile</strong><small>Update preferences and emergency details</small></span></Link>
      </section>
    </div>
  );
}

function UpcomingCard({ booking }: { booking: Booking }) {
  const { state } = useStore();
  const provider = state.accounts.find((account) => account.id === booking.providerId);
  if (!provider) return null;
  return (
    <section className="upcoming-card">
      <div><span className="eyebrow">Next booking</span><h2>{booking.dateLabel} · {booking.startTime}</h2><p>{booking.notes}</p></div>
      <div className="upcoming-provider"><ProfileAvatar account={provider} size={52} /><span><strong>{provider.name}</strong><small>{bookingTimeRange(booking)}</small></span></div>
      <Link className="button button-light" to="/user/bookings">View details</Link>
    </section>
  );
}

export function ProviderSearch() {
  const { state, currentUser, toggleFavorite } = useStore();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const providers = useMemo(() => state.accounts.filter((account) =>
    (account.role === "caregiver" || account.role === "tutor") &&
    (type === "all" || account.role === type) &&
    `${account.name} ${account.skills?.join(" ")}`.toLowerCase().includes(query.toLowerCase())
  ), [state.accounts, query, type]);
  const favorites = currentUser ? state.favorites[currentUser.id] ?? [] : [];
  return (
    <div className="page">
      <div className="page-heading"><div><span className="eyebrow">Explore local care</span><h1>Find your perfect match</h1><p>Compare profiles, skills, availability and family reviews.</p></div></div>
      <div className="filter-bar">
        <label><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or specialty" /></label>
        <select value={type} onChange={(event) => setType(event.target.value)}><option value="all">All services</option><option value="caregiver">Caregivers</option><option value="tutor">Tutors</option></select>
      </div>
      <div className="results-heading"><strong>{providers.length} providers</strong><span>Sorted by distance</span></div>
      <div className="card-grid">{providers.map((provider) => <ProviderCard key={provider.id} account={provider} favorite={favorites.includes(provider.id)} onFavorite={() => toggleFavorite(provider.id)} />)}</div>
    </div>
  );
}

export function ProviderDetails() {
  const { id } = useParams();
  const { state, currentUser, toggleFavorite, createBooking } = useStore();
  const navigate = useNavigate();
  const provider = state.accounts.find((account) => account.id === id);
  const [requestSent, setRequestSent] = useState(false);
  if (!provider) return <div className="empty"><h1>Provider not found</h1><Link to="/user/search">Back to search</Link></div>;
  const favorite = currentUser ? state.favorites[currentUser.id]?.includes(provider.id) : false;
  const request = () => {
    createBooking({ providerId: provider.id, appointmentType: "one_time", dateISO: "2026-12-28", dateLabel: "Mon, Dec 28", startTime: "9:00 AM", endTime: "12:00 PM", durationHours: 3, notes: "Demo booking request", location: currentUser?.address });
    setRequestSent(true);
  };
  return (
    <div className="page profile-page">
      <Link className="back-link" to="/user/search">← Back to search</Link>
      <section className="profile-hero">
        <ProfileAvatar account={provider} size={110} />
        <div><span className="eyebrow">{provider.providerType}</span><h1>{provider.name}</h1><p>{provider.headline}</p><div className="meta-row"><span>★ {averageRating(provider) || "New"}</span><span>{provider.distanceKm?.toFixed(1)} km away</span><span>{provider.responseTime} response</span></div></div>
        <button className={`icon-button ${favorite ? "is-favorite" : ""}`} onClick={() => toggleFavorite(provider.id)}><Heart fill={favorite ? "currentColor" : "none"} /></button>
      </section>
      <div className="profile-layout">
        <div>
          <section className="content-card"><h2>About {provider.name.split(" ")[0]}</h2><p>{provider.bio}</p><div className="skill-list">{provider.skills?.map((skill) => <span key={skill}>{skill}</span>)}</div></section>
          <section className="content-card"><h2>Family reviews</h2>{provider.reviews?.slice(0, 3).map((review) => <article className="review" key={review.id}><div><strong>{review.reviewerName}</strong><span>{formatDateShort(review.date)}</span></div><p>“{review.comment}”</p><span className="review-stars"><Star fill="currentColor" size={15} /> {review.rating}</span></article>)}</section>
        </div>
        <aside className="booking-card"><strong>{formatCurrency(provider.rate ?? 0)}<small>/hour</small></strong><p><MapPin size={16} /> {provider.area}</p><p><CheckCircle2 size={16} /> Verified and background checked</p>{requestSent ? <button className="button button-primary" onClick={() => navigate("/user/bookings")}>Request sent · View booking</button> : <button className="button button-primary" onClick={request}>Send care request</button>}<button className="button button-secondary" onClick={() => navigate("/user/messages")}>Message provider</button></aside>
      </div>
    </div>
  );
}

export function ParentBookings() {
  const { state, currentUser } = useStore();
  const [filter, setFilter] = useState("all");
  const bookings = state.bookings.filter((booking) => booking.parentId === currentUser?.id && (filter === "all" || booking.status === filter));
  return (
    <div className="page">
      <div className="page-heading"><div><span className="eyebrow">Your schedule</span><h1>Bookings</h1><p>Everything you need for upcoming and past care.</p></div></div>
      <div className="tabs">{["all", "pending", "accepted", "completed"].map((item) => <button className={filter === item ? "active" : ""} onClick={() => setFilter(item)} key={item}>{item}</button>)}</div>
      <div className="booking-list">{bookings.map((booking) => {
        const provider = state.accounts.find((account) => account.id === booking.providerId);
        return provider && <article className="booking-row" key={booking.id}><ProfileAvatar account={provider} size={54} /><div className="booking-info"><strong>{provider.name}</strong><span>{booking.dateLabel} · {bookingTimeRange(booking)}</span><small>{booking.location}</small></div><StatusBadge status={booking.status} /><strong>{formatCurrency(booking.totalAmount)}</strong></article>;
      })}</div>
    </div>
  );
}

export function ParentProfile() {
  const { currentUser, updateProfile } = useStore();
  const [saved, setSaved] = useState(false);
  if (!currentUser) return null;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    updateProfile({ name: String(data.get("name")), phone: String(data.get("phone")), address: String(data.get("address")), childName: String(data.get("childName")), carePreferences: String(data.get("carePreferences")) });
    setSaved(true);
  };
  return (
    <div className="page narrow">
      <div className="page-heading"><div><span className="eyebrow">Family settings</span><h1>Profile & preferences</h1><p>Keep details current so providers can prepare.</p></div></div>
      <form className="content-card form-grid" onSubmit={submit}>
        <div className="profile-summary full"><ProfileImageEditor /><div><strong>{currentUser.name}</strong><span>{currentUser.email}</span></div></div>
        <label>Full name<input name="name" defaultValue={currentUser.name} /></label>
        <label>Phone<input name="phone" defaultValue={currentUser.phone} /></label>
        <label className="full">Address<input name="address" defaultValue={currentUser.address} /></label>
        <label>Child's name<input name="childName" defaultValue={currentUser.childName} /></label>
        <label>Care preferences<input name="carePreferences" defaultValue={currentUser.carePreferences} /></label>
        <button className="button button-primary" type="submit">{saved ? "Saved!" : "Save changes"}</button>
      </form>
    </div>
  );
}

export function Messages() {
  const { state, currentUser, sendMessage, sendReply, markConversationRead } = useStore();
  const [text, setText] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const conversations = useMemo(
    () => state.conversations.filter((item) => currentUser && item.participantIds.includes(currentUser.id)),
    [state.conversations, currentUser]
  );
  const conversation = conversations.find((item) => item.id === selectedId) ?? conversations[0];
  useEffect(() => {
    if (!selectedId && conversations[0]) setSelectedId(conversations[0].id);
  }, [conversations, selectedId]);
  useEffect(() => {
    if (conversation) markConversationRead(conversation.id);
  }, [conversation?.id, markConversationRead]);

  const otherId = conversation?.participantIds.find((id) => id !== currentUser?.id);
  const other = state.accounts.find((account) => account.id === otherId);
  const quickReplies = ["Confirmed for tomorrow", "I'll bring the sensory toys", "On my way!"];
  const send = (message: string) => {
    const body = message.trim();
    if (!conversation || !body) return;
    sendMessage(conversation.id, body);
    setText("");
    window.setTimeout(() => {
      sendReply(conversation.id, "Thanks! I’ve noted that and will keep you updated.");
    }, 850);
  };

  return (
    <div className="page">
      <div className="page-heading"><div><span className="eyebrow">Stay connected</span><h1>Messages</h1></div></div>
      <section className={`inbox-layout ${conversation ? "thread-open" : ""}`}>
        <aside className="conversation-list">
          <div className="conversation-list__heading"><strong>Inbox</strong><small>{conversations.length} conversations</small></div>
          {conversations.map((item) => {
            const itemOtherId = item.participantIds.find((id) => id !== currentUser?.id);
            const itemOther = state.accounts.find((account) => account.id === itemOtherId);
            const last = item.messages[item.messages.length - 1];
            const unread = last && last.senderId !== currentUser?.id && !item.readBy.includes(currentUser?.id ?? "");
            return itemOther && (
              <button key={item.id} className={conversation?.id === item.id ? "active" : ""} onClick={() => setSelectedId(item.id)}>
                <ProfileAvatar account={itemOther} size={46} />
                <span className="conversation-copy"><span><strong>{itemOther.name}</strong><small>{last ? formatRelativeDay(last.timestamp) : ""}</small></span><em>{roleSubtitle(itemOther.role)}</em><p>{last?.text ?? "Start a conversation"}</p></span>
                {unread && <b className="unread-badge">1</b>}
              </button>
            );
          })}
        </aside>
        <section className="chat-card">
          {other && (
            <header>
              <button className="back-to-inbox" onClick={() => setSelectedId(null)}>← Inbox</button>
              <ProfileAvatar account={other} size={44} />
              <div><strong>{other.name}</strong><small>{roleSubtitle(other.role)} · replies in {other.responseTime}</small></div>
            </header>
          )}
          <div className="messages">
            {conversation?.messages.map((message, index) => {
              const previous = conversation.messages[index - 1];
              const date = new Date(message.timestamp).toDateString();
              const previousDate = previous ? new Date(previous.timestamp).toDateString() : "";
              const mine = message.senderId === currentUser?.id;
              const read = mine && conversation.readBy.includes(otherId ?? "");
              return (
                <div className="message-group" key={message.id}>
                  {date !== previousDate && <span className="date-divider">{formatDateMedium(message.timestamp)}</span>}
                  <div className={mine ? "mine" : ""}>
                    <p>{message.text}</p>
                    <small>{formatTimeLabel(message.timestamp)} · {mine ? (read ? "Read" : "Sent") : "Received"}</small>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="quick-replies">{quickReplies.map((reply) => <button key={reply} onClick={() => send(reply)}>{reply}</button>)}</div>
          <form onSubmit={(event) => { event.preventDefault(); send(text); }}>
            <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a message..." />
            <button className="button button-primary">Send</button>
          </form>
        </section>
      </section>
    </div>
  );
}
