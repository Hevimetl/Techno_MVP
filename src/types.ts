export type Role = "parent" | "caregiver" | "tutor" | "admin";

export type AccountStatus = "active" | "pending" | "suspended";

export type ProviderType = "Caregiver" | "Tutor";

export type DayName =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type AvailabilityDay = {
  enabled: boolean;
  from: string;
  to: string;
};

export type Availability = Record<DayName, AvailabilityDay>;

export type Review = {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  rating: number;
  comment: string;
  date: string;
};

export type Account = {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  address: string;
  area: string;
  bio: string;
  status: AccountStatus;
  joinedAt: string;
  verified?: boolean;
  /** Parent-specific fields */
  childName?: string;
  childAge?: string;
  carePreferences?: string;
  emergencyContact?: string;
  /** Provider-specific fields */
  providerType?: ProviderType;
  headline?: string;
  rate?: number;
  skills?: string[];
  availability?: Availability;
  distanceKm?: number;
  reviews?: Review[];
  responseTime?: string;
  completedJobs?: number;
  subjects?: string[];
  accommodationNotes?: string;
  sessionPlan?: string;
  lessonMilestones?: string[];
  careRoutine?: string;
  safetyNotes?: string;
};

export type BookingStatus =
  | "pending"
  | "accepted"
  | "completed"
  | "cancelled"
  | "rejected";

export type AppointmentType = "one_time" | "schedule";

export type Booking = {
  id: string;
  parentId: string;
  providerId: string;
  serviceType: "caregiver" | "tutor";
  status: BookingStatus;
  appointmentType: AppointmentType;
  dateLabel: string;
  dateISO?: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  ratePerHour: number;
  totalAmount: number;
  location: string;
  notes: string;
  scheduleDays?: string[];
  scheduleName?: string;
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
  hasReview?: boolean;
};

export type Message = {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
};

export type Conversation = {
  id: string;
  participantIds: string[];
  messages: Message[];
  /** User ids that have seen the latest message. */
  readBy: string[];
};

export type FeedbackEntry = {
  id: string;
  userId: string;
  userName: string;
  category: string;
  message: string;
  createdAt: string;
};

export type AppSettings = {
  notifications: boolean;
  language: "English" | "Filipino";
  timezone: "Asia/Manila" | "Asia/Singapore";
  reducedMotion: boolean;
  highContrast: boolean;
};

export type AppState = {
  accounts: Account[];
  bookings: Booking[];
  conversations: Conversation[];
  favorites: Record<string, string[]>;
  feedback: FeedbackEntry[];
  settings: AppSettings;
  currentUserId: string | null;
  isGuest: boolean;
};

export type NewBookingInput = {
  providerId: string;
  appointmentType: AppointmentType;
  dateISO: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  notes: string;
  scheduleDays?: string[];
  scheduleName?: string;
  location?: string;
};

export type NewAccountInput = {
  name: string;
  email: string;
  phone: string;
  role: Extract<Role, "parent" | "caregiver" | "tutor">;
  address?: string;
  area?: string;
};
