import type { Account, Booking, Role } from "@/types";

export function formatCurrency(value: number): string {
  return `₱${Math.round(value).toLocaleString("en-PH")}`;
}

export function averageRating(account: Account): number {
  const reviews = account.reviews ?? [];
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Number((total / reviews.length).toFixed(1));
}

export function reviewCount(account: Account): number {
  return account.reviews?.length ?? 0;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function formatDateLong(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateMedium(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatDateShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTimeLabel(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatRelativeDay(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date("2026-12-21T10:00:00");
  const diffDays = Math.round(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
      new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) /
      86400000
  );
  if (diffDays <= 0) return formatTimeLabel(timestamp);
  if (diffDays === 1) return "Yesterday";
  return formatDateMedium(timestamp);
}

/** Convert 24-hour "HH:mm" into a friendly "9:00 AM" label. */
export function formatTime24(value: string): string {
  const [hoursRaw, minutesRaw] = value.split(":");
  const hours = Number(hoursRaw);
  const minutes = Number(minutesRaw);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return value;
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return phone;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`.trim();
}

export function formatProviderType(account: Account): string {
  if (account.providerType) return account.providerType;
  if (account.role === "tutor") return "Tutor";
  if (account.role === "caregiver") return "Caregiver";
  return "Member";
}

export function roleSubtitle(role: Role): string {
  switch (role) {
    case "parent":
      return "Parent / Guardian";
    case "caregiver":
      return "Caregiver / Nanny";
    case "tutor":
      return "Tutor";
    case "admin":
      return "Administrator";
  }
}

export function bookingTimeRange(booking: Booking): string {
  return `${booking.startTime} – ${booking.endTime}`;
}

export function statusTone(status: string): "pending" | "accepted" | "completed" | "cancelled" | "info" {
  switch (status.toLowerCase()) {
    case "pending":
      return "pending";
    case "accepted":
    case "active":
      return "accepted";
    case "completed":
      return "completed";
    case "cancelled":
    case "rejected":
    case "suspended":
      return "cancelled";
    default:
      return "info";
  }
}

export function bookingStatusLabel(status: string): string {
  const s = status.toLowerCase();
  if (s === "pending") return "Pending";
  if (s === "accepted") return "Accepted";
  if (s === "completed") return "Completed";
  if (s === "cancelled") return "Cancelled";
  if (s === "rejected") return "Rejected";
  return s.charAt(0).toUpperCase() + s.slice(1);
}
