import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  Account,
  AppSettings,
  AppState,
  Booking,
  NewAccountInput,
  NewBookingInput,
  Role,
} from "@/types";
import { createSeedState, DEMO_ACCOUNTS, makeAvailability } from "./mockDatabase";

const STORAGE_KEY = "hirayag-showcase-v1";

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

const LEGACY_NAME_REPLACEMENTS: Record<string, string> = {
  "Natasha Romanoff": "Elena Reyes",
  "Wanda Maximoff": "Camille Santos",
  "Clark Kent": "Miguel Torres",
  "Peter Parker": "Adrian Navarro",
  "Jared Lipawen": "Luis Mendoza",
  "Marco Bascos": "Rafael Bautista",
  "Diana Cruz": "Maricar Flores",
  "Alexis Mercado": "Andrea Castillo",
};

const LEGACY_EMAIL_REPLACEMENTS: Record<string, string> = {
  "natasha.romanoff@demo.hirayag.app": "elena.reyes@demo.hirayag.app",
  "wanda.maximoff@demo.hirayag.app": "camille.santos@demo.hirayag.app",
  "clark.kent@demo.hirayag.app": "miguel.torres@demo.hirayag.app",
  "peter.parker@demo.hirayag.app": "adrian.navarro@demo.hirayag.app",
  "jared.lipawen@demo.hirayag.app": "luis.mendoza@demo.hirayag.app",
  "marco.bascos@demo.hirayag.app": "rafael.bautista@demo.hirayag.app",
  "diana.cruz@demo.hirayag.app": "maricar.flores@demo.hirayag.app",
  "admin@demo.hirayag.app": "andrea.castillo@demo.hirayag.app",
};

function replaceLegacyNames(value: string): string {
  let result = value;
  for (const [legacy, grounded] of Object.entries(LEGACY_NAME_REPLACEMENTS)) {
    result = result.replaceAll(legacy, grounded);
  }
  const firstNames: Record<string, string> = {
    Natasha: "Elena",
    Wanda: "Camille",
    Clark: "Miguel",
    Peter: "Adrian",
    Jared: "Luis",
    Marco: "Rafael",
    Diana: "Maricar",
    Alexis: "Andrea",
  };
  for (const [legacy, grounded] of Object.entries(firstNames)) {
    result = result.replace(new RegExp(`\\b${legacy}\\b`, "g"), grounded);
  }
  return result;
}

function migrateLegacyNames(state: AppState): AppState {
  return {
    ...state,
    accounts: state.accounts.map((account) => ({
      ...account,
      name: replaceLegacyNames(account.name),
      email: LEGACY_EMAIL_REPLACEMENTS[account.email] ?? account.email,
      reviews: account.reviews?.map((review) => ({
        ...review,
        reviewerName: replaceLegacyNames(review.reviewerName),
      })),
    })),
    conversations: state.conversations.map((conversation) => ({
      ...conversation,
      messages: conversation.messages.map((message) => ({
        ...message,
        text: replaceLegacyNames(message.text),
      })),
    })),
    feedback: state.feedback.map((entry) => ({
      ...entry,
      userName: replaceLegacyNames(entry.userName),
      message: replaceLegacyNames(entry.message),
    })),
  };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.bookings)) {
      return createSeedState();
    }
    const seed = createSeedState();
    const merged = {
      ...seed,
      ...parsed,
      settings: { ...seed.settings, ...parsed.settings },
    };
    return migrateLegacyNames(merged);
  } catch {
    return createSeedState();
  }
}

type RegisterResult = { ok: true; accountId: string } | { ok: false; message: string };

type StoreValue = {
  state: AppState;
  currentUser: Account | null;
  login: (accountId: string, asGuest?: boolean) => void;
  logout: () => void;
  switchRole: (role: Role) => void;
  registerAccount: (input: NewAccountInput) => RegisterResult;
  updateProfile: (patch: Partial<Account>) => void;
  toggleFavorite: (providerId: string) => void;
  createBooking: (input: NewBookingInput) => string | null;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  cancelBooking: (id: string) => void;
  addReview: (bookingId: string, rating: number, comment: string) => void;
  ensureConversation: (otherUserId: string) => string | null;
  sendMessage: (conversationId: string, text: string) => void;
  sendReply: (conversationId: string, text: string) => void;
  markConversationRead: (conversationId: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  submitFeedback: (category: string, message: string) => void;
  setProviderVerification: (providerId: string, status: "active" | "suspended") => void;
  toggleAccountStatus: (userId: string) => void;
  resetDemo: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage may be unavailable (private mode). The showcase still works in memory.
    }
  }, [state]);

  const currentUser = useMemo(
    () => state.accounts.find((account) => account.id === state.currentUserId) ?? null,
    [state.accounts, state.currentUserId]
  );

  const login = useCallback((accountId: string, asGuest = false) => {
    setState((prev) => ({
      ...prev,
      currentUserId: accountId,
      isGuest: asGuest,
    }));
  }, []);

  const sendReply = useCallback((conversationId: string, text: string) => {
    const body = text.trim();
    if (!body) return;
    setState((prev) => {
      const conversation = prev.conversations.find((item) => item.id === conversationId);
      if (!conversation || !prev.currentUserId) return prev;
      const senderId = conversation.participantIds.find((id) => id !== prev.currentUserId);
      if (!senderId) return prev;
      return {
        ...prev,
        conversations: prev.conversations.map((item) =>
          item.id === conversationId
            ? {
                ...item,
                messages: [
                  ...item.messages,
                  {
                    id: makeId("msg"),
                    senderId,
                    text: body,
                    timestamp: nowIso(),
                  },
                ],
                readBy: [senderId],
              }
            : item
        ),
      };
    });
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null, isGuest: false }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const switchRole = useCallback((role: Role) => {
    const demo = DEMO_ACCOUNTS.find((entry) => entry.role === role);
    if (!demo) return;
    setState((prev) => ({
      ...prev,
      currentUserId: demo.accountId,
      isGuest: false,
    }));
  }, []);

  const registerAccount = useCallback((input: NewAccountInput): RegisterResult => {
    const email = input.email.trim().toLowerCase();
    let result: RegisterResult = { ok: false, message: "Unable to create account." };

    setState((prev) => {
      if (prev.accounts.some((account) => account.email.toLowerCase() === email)) {
        result = { ok: false, message: "That email is already used by a demo account." };
        return prev;
      }

      const id = makeId("user");
      const isProvider = input.role === "caregiver" || input.role === "tutor";
      const newAccount: Account = {
        id,
        role: input.role,
        name: input.name.trim() || "New Member",
        email,
        phone: input.phone.trim(),
        avatar: isProvider ? "/assets/avatars/newuser2.svg" : "/assets/avatars/newuser.svg",
        address: input.address?.trim() || "Baguio City",
        area: input.area?.trim() || "Baguio City",
        bio: isProvider
          ? "New on Hirayag — excited to support local families."
          : "New Hirayag parent looking for trusted care.",
        status: isProvider ? "pending" : "active",
        verified: isProvider ? false : undefined,
        joinedAt: nowIso(),
        ...(input.role === "parent"
          ? {
              childName: "",
              childAge: "",
              carePreferences: "",
              emergencyContact: "",
            }
          : {
              providerType: input.role === "tutor" ? "Tutor" : "Caregiver",
              headline: input.role === "tutor" ? "New tutor on Hirayag" : "New caregiver on Hirayag",
              rate: input.role === "tutor" ? 350 : 300,
              skills: input.role === "tutor" ? ["Reading support", "Homework help"] : ["Child care", "Playtime"],
              availability: makeAvailability(),
              distanceKm: 2.0,
              responseTime: "~30 min",
              completedJobs: 0,
              reviews: [],
            }),
      };

      result = { ok: true, accountId: id };
      return {
        ...prev,
        accounts: [...prev.accounts, newAccount],
        currentUserId: id,
        isGuest: false,
      };
    });

    return result;
  }, []);

  const updateProfile = useCallback((patch: Partial<Account>) => {
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      return {
        ...prev,
        accounts: prev.accounts.map((account) =>
          account.id === prev.currentUserId
            ? { ...account, ...patch, id: account.id, role: account.role }
            : account
        ),
      };
    });
  }, []);

  const toggleFavorite = useCallback((providerId: string) => {
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      const current = prev.favorites[prev.currentUserId] ?? [];
      const next = current.includes(providerId)
        ? current.filter((id) => id !== providerId)
        : [...current, providerId];
      return {
        ...prev,
        favorites: { ...prev.favorites, [prev.currentUserId]: next },
      };
    });
  }, []);

  const createBooking = useCallback(
    (input: NewBookingInput): string | null => {
      let createdId: string | null = null;
      setState((prev) => {
        const parent = prev.accounts.find((account) => account.id === prev.currentUserId);
        const provider = prev.accounts.find((account) => account.id === input.providerId);
        if (!parent || parent.role !== "parent" || !provider) return prev;

        const id = makeId("bk");
        createdId = id;
        const rate = provider.rate ?? 300;
        const booking: Booking = {
          id,
          parentId: parent.id,
          providerId: provider.id,
          serviceType: provider.providerType === "Tutor" ? "tutor" : "caregiver",
          status: "pending",
          appointmentType: input.appointmentType,
          dateLabel: input.dateLabel,
          dateISO: input.dateISO,
          startTime: input.startTime,
          endTime: input.endTime,
          durationHours: input.durationHours,
          ratePerHour: rate,
          totalAmount: Math.round(rate * input.durationHours),
          location: input.location?.trim() || parent.address,
          notes: input.notes.trim(),
          scheduleDays: input.scheduleDays,
          scheduleName: input.scheduleName,
          createdAt: nowIso(),
        };

        return { ...prev, bookings: [booking, ...prev.bookings] };
      });
      return createdId;
    },
    []
  );

  const updateBooking = useCallback((id: string, patch: Partial<Booking>) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((booking) => {
        if (booking.id !== id) return booking;
        const next = { ...booking, ...patch };
        if (patch.status === "accepted" && !next.acceptedAt) next.acceptedAt = nowIso();
        if (patch.status === "completed") {
          if (!next.acceptedAt) next.acceptedAt = nowIso();
          if (!next.completedAt) next.completedAt = nowIso();
        }
        return next;
      }),
    }));
  }, []);

  const cancelBooking = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((booking) =>
        booking.id === id ? { ...booking, status: "cancelled" } : booking
      ),
    }));
  }, []);

  const addReview = useCallback((bookingId: string, rating: number, comment: string) => {
    setState((prev) => {
      const booking = prev.bookings.find((item) => item.id === bookingId);
      const parent = prev.accounts.find((account) => account.id === prev.currentUserId);
      if (!booking || !parent) return prev;

      const reviewId = makeId("rev");
      return {
        ...prev,
        bookings: prev.bookings.map((item) =>
          item.id === bookingId ? { ...item, hasReview: true } : item
        ),
        accounts: prev.accounts.map((account) =>
          account.id === booking.providerId
            ? {
                ...account,
                reviews: [
                  {
                    id: reviewId,
                    reviewerId: parent.id,
                    reviewerName: parent.name,
                    reviewerAvatar: parent.avatar,
                    rating,
                    comment: comment.trim(),
                    date: nowIso(),
                  },
                  ...(account.reviews ?? []),
                ],
              }
            : account
        ),
      };
    });
  }, []);

  const ensureConversation = useCallback((otherUserId: string): string | null => {
    let conversationId: string | null = null;
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      const existing = prev.conversations.find(
        (conversation) =>
          conversation.participantIds.includes(prev.currentUserId as string) &&
          conversation.participantIds.includes(otherUserId)
      );
      if (existing) {
        conversationId = existing.id;
        return prev;
      }
      const id = makeId("conv");
      conversationId = id;
      return {
        ...prev,
        conversations: [
          ...prev.conversations,
          {
            id,
            participantIds: [prev.currentUserId as string, otherUserId],
            messages: [],
            readBy: [prev.currentUserId as string],
          },
        ],
      };
    });
    return conversationId;
  }, []);

  const sendMessage = useCallback((conversationId: string, text: string) => {
    const body = text.trim();
    if (!body) return;
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      return {
        ...prev,
        conversations: prev.conversations.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [
                  ...conversation.messages,
                  {
                    id: makeId("msg"),
                    senderId: prev.currentUserId as string,
                    text: body,
                    timestamp: nowIso(),
                  },
                ],
                readBy: [prev.currentUserId as string],
              }
            : conversation
        ),
      };
    });
  }, []);

  const markConversationRead = useCallback((conversationId: string) => {
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      return {
        ...prev,
        conversations: prev.conversations.map((conversation) => {
          if (conversation.id !== conversationId) return conversation;
          if (conversation.readBy.includes(prev.currentUserId as string)) return conversation;
          return {
            ...conversation,
            readBy: [...conversation.readBy, prev.currentUserId as string],
          };
        }),
      };
    });
  }, []);

  const submitFeedback = useCallback((category: string, message: string) => {
    setState((prev) => {
      const user = prev.accounts.find((account) => account.id === prev.currentUserId);
      if (!user) return prev;
      return {
        ...prev,
        feedback: [
          {
            id: makeId("fb"),
            userId: user.id,
            userName: user.name,
            category,
            message: message.trim(),
            createdAt: nowIso(),
          },
          ...prev.feedback,
        ],
      };
    });
  }, []);

  const setProviderVerification = useCallback(
    (providerId: string, status: "active" | "suspended") => {
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((account) =>
          account.id === providerId
            ? { ...account, status, verified: status === "active" }
            : account
        ),
      }));
    },
    []
  );

  const toggleAccountStatus = useCallback((userId: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((account) => {
        if (account.id !== userId || account.role === "admin") return account;
        return {
          ...account,
          status: account.status === "suspended" ? "active" : "suspended",
        };
      }),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(createSeedState());
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      currentUser,
      login,
      logout,
      switchRole,
      registerAccount,
      updateProfile,
      toggleFavorite,
      createBooking,
      updateBooking,
      cancelBooking,
      addReview,
      ensureConversation,
      sendMessage,
      sendReply,
      markConversationRead,
      updateSettings,
      submitFeedback,
      setProviderVerification,
      toggleAccountStatus,
      resetDemo,
    }),
    [
      state,
      currentUser,
      login,
      logout,
      switchRole,
      registerAccount,
      updateProfile,
      toggleFavorite,
      createBooking,
      updateBooking,
      cancelBooking,
      addReview,
      ensureConversation,
      sendMessage,
      sendReply,
      markConversationRead,
      updateSettings,
      submitFeedback,
      setProviderVerification,
      toggleAccountStatus,
      resetDemo,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
