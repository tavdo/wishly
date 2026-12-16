import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import {
  seedContributions,
  seedConversations,
  seedEncouragements,
  seedMessages,
  seedNotifications,
  seedUsers,
  seedWishes,
} from '../data/seed';
import { loadJSON, persistAppSnapshot, uid } from '../lib/storage';
import type {
  AppNotification,
  Contribution,
  Conversation,
  Encouragement,
  FulfillmentType,
  Message,
  User,
  Wish,
  WishCategory,
  WishStatus,
} from '../types';

interface AppState {
  users: User[];
  wishes: Wish[];
  contributions: Contribution[];
  conversations: Conversation[];
  messages: Message[];
  encouragements: Encouragement[];
  notifications: AppNotification[];
  currentUserId: string | null;
}

interface CreateWishInput {
  title: string;
  description: string;
  category: WishCategory;
  fulfillmentType: FulfillmentType;
  targetAmount: number;
  city?: string;
  showCity: boolean;
  imageUrl?: string;
  productDetails?: string;
  notes?: string;
}

interface AppContextValue extends AppState {
  currentUser: User | null;
  isAdmin: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (input: {
    email: string;
    password: string;
    anonymousUsername: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (
    patch: Partial<Pick<User, 'anonymousUsername' | 'city' | 'password'>>,
  ) => { ok: boolean; error?: string };
  resetPassword: (email: string, newPassword: string) => { ok: boolean; error?: string };
  createWish: (input: CreateWishInput) => Wish;
  updateWish: (id: string, patch: Partial<Wish>) => void;
  deleteWish: (id: string) => void;
  cancelWish: (id: string) => void;
  contributeFinancial: (input: {
    wishId: string;
    amount: number;
    message?: string;
  }) => { ok: boolean; error?: string; contribution?: Contribution };
  contributePhysical: (input: {
    wishId: string;
    message?: string;
    deliveryNotes?: string;
  }) => { ok: boolean; error?: string; contribution?: Contribution };
  confirmDelivery: (contributionId: string) => { ok: boolean; error?: string };
  sendMessage: (conversationId: string, content: string) => void;
  startConversation: (otherUserId: string, wishId?: string, initialMessage?: string) => string;
  markMessagesRead: (conversationId: string) => void;
  addEncouragement: (wishId: string, message: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  reportWish: (wishId: string) => void;
  moderateWish: (wishId: string, status: WishStatus) => void;
  getUserById: (id: string) => User | undefined;
  getWishById: (id: string) => Wish | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

const INITIAL: AppState = {
  users: seedUsers,
  wishes: seedWishes,
  contributions: seedContributions,
  conversations: seedConversations,
  messages: seedMessages,
  encouragements: seedEncouragements,
  notifications: seedNotifications,
  currentUserId: null,
};

function pushNotification(
  list: AppNotification[],
  n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>,
): AppNotification[] {
  return [
    {
      ...n,
      id: uid('notif'),
      createdAt: new Date().toISOString(),
      read: false,
    },
    ...list,
  ];
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = loadJSON<Partial<AppState> | null>('app-state', null);
    const session = loadJSON<string | null>('session', null);
    if (!saved) {
      return { ...INITIAL, currentUserId: session };
    }
    return {
      users: saved.users ?? seedUsers,
      wishes: saved.wishes ?? seedWishes,
      contributions: saved.contributions ?? seedContributions,
      conversations: saved.conversations ?? seedConversations,
      messages: saved.messages ?? seedMessages,
      encouragements: saved.encouragements ?? seedEncouragements,
      notifications: saved.notifications ?? seedNotifications,
      currentUserId: session,
    };
  });

  useEffect(() => {
    persistAppSnapshot(state as unknown as Record<string, unknown>, state.currentUserId);
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

  const isAdmin = currentUser?.role === 'admin';

  const login = useCallback((email: string, password: string) => {
    const normalized = email.toLowerCase().trim();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password,
    );
    if (!user) return { ok: false, error: 'ელფოსტა ან პაროლი არასწორია.' };
    flushSync(() => {
      setState((s) => {
        const next = { ...s, currentUserId: user.id };
        persistAppSnapshot(next as unknown as Record<string, unknown>, user.id);
        return next;
      });
    });
    return { ok: true };
  }, [state.users]);

  const register = useCallback(
    (input: { email: string; password: string; anonymousUsername: string }) => {
      const email = input.email.toLowerCase().trim();
      if (!email || !email.includes('@') || !email.includes('.')) {
        return { ok: false, error: 'შეიყვანე სწორი ელფოსტა.' };
      }
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'ეს ელფოსტა უკვე რეგისტრირებულია.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო.' };
      }

      let seed = Math.floor(100 + Math.random() * 900);
      let anonymousUsername = input.anonymousUsername.trim();

      if (anonymousUsername) {
        if (state.users.some((u) => u.anonymousUsername === anonymousUsername)) {
          return { ok: false, error: 'ეს ანონიმური სახელი უკვე დაკავებულია. სცადე სხვა.' };
        }
      } else {
        anonymousUsername = `მეოცნებე #${seed}`;
        let attempts = 0;
        while (
          state.users.some((u) => u.anonymousUsername === anonymousUsername) &&
          attempts < 50
        ) {
          seed = Math.floor(100 + Math.random() * 900);
          anonymousUsername = `მეოცნებე #${seed}`;
          attempts += 1;
        }
      }

      const user: User = {
        id: uid('user'),
        email,
        password: input.password,
        anonymousUsername,
        avatarSeed: seed,
        role: 'user',
        createdAt: new Date().toISOString(),
      };

      let registered = false;
      flushSync(() => {
        setState((s) => {
          if (s.users.some((u) => u.email.toLowerCase() === email)) {
            return s;
          }
          registered = true;
          const next = {
            ...s,
            users: [...s.users, user],
            currentUserId: user.id,
          };
          persistAppSnapshot(next as unknown as Record<string, unknown>, user.id);
          return next;
        });
      });

      if (!registered) {
        return { ok: false, error: 'ეს ელფოსტა უკვე რეგისტრირებულია.' };
      }
      return { ok: true };
    },
    [state.users],
  );

  const logout = useCallback(() => {
    flushSync(() => {
      setState((s) => {
        const next = { ...s, currentUserId: null };
        persistAppSnapshot(next as unknown as Record<string, unknown>, null);
        return next;
      });
    });
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<User, 'anonymousUsername' | 'city' | 'password'>>) => {
      if (!state.currentUserId) return { ok: false, error: 'გთხოვთ შეხვიდეთ სისტემაში.' };
      if (patch.anonymousUsername) {
        const name = patch.anonymousUsername.trim();
        if (!name) return { ok: false, error: 'ანონიმური სახელი ცარიელი ვერ იქნება.' };
        const taken = state.users.some(
          (u) => u.id !== state.currentUserId && u.anonymousUsername === name,
        );
        if (taken) return { ok: false, error: 'ეს ანონიმური სახელი უკვე დაკავებულია.' };
        patch = { ...patch, anonymousUsername: name };
      }
      if (patch.password && patch.password.length < 6) {
        return { ok: false, error: 'პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო.' };
      }
      setState((s) => ({
        ...s,
        users: s.users.map((u) =>
          u.id === s.currentUserId ? { ...u, ...patch } : u,
        ),
      }));
      return { ok: true };
    },
    [state.currentUserId, state.users],
  );

  const resetPassword = useCallback(
    (email: string, newPassword: string) => {
      const user = state.users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase().trim(),
      );
      if (!user) return { ok: false, error: 'მომხმარებელი ვერ მოიძებნა.' };
      if (newPassword.length < 6) {
        return { ok: false, error: 'პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო.' };
      }
      setState((s) => ({
        ...s,
        users: s.users.map((u) =>
          u.id === user.id ? { ...u, password: newPassword } : u,
        ),
      }));
      return { ok: true };
    },
    [state.users],
  );

  const createWish = useCallback(
    (input: CreateWishInput) => {
      if (!state.currentUserId) throw new Error('Unauthorized');
      const wish: Wish = {
        id: uid('wish'),
        userId: state.currentUserId,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        fulfillmentType: input.fulfillmentType,
        targetAmount: input.targetAmount,
        collectedAmount: 0,
        supportersCount: 0,
        status: 'active',
        city: input.city,
        showCity: input.showCity,
        imageUrl: input.imageUrl,
        productDetails: input.productDetails,
        notes: input.notes,
        createdAt: new Date().toISOString(),
        reportCount: 0,
      };
      setState((s) => ({
        ...s,
        wishes: [wish, ...s.wishes],
        notifications: pushNotification(s.notifications, {
          userId: s.currentUserId!,
          type: 'wish_status',
          title: 'სურვილი გამოქვეყნდა',
          body: `"${wish.title}" წარმატებით გამოქვეყნდა.`,
          link: `/wishes/${wish.id}`,
        }),
      }));
      return wish;
    },
    [state.currentUserId],
  );

  const updateWish = useCallback((id: string, patch: Partial<Wish>) => {
    setState((s) => ({
      ...s,
      wishes: s.wishes.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }));
  }, []);

  const deleteWish = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      wishes: s.wishes.filter((w) => w.id !== id),
    }));
  }, []);

  const cancelWish = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      wishes: s.wishes.map((w) =>
        w.id === id ? { ...w, status: 'cancelled' as WishStatus } : w,
      ),
    }));
  }, []);

  const contributeFinancial = useCallback(
    (input: { wishId: string; amount: number; message?: string }) => {
      if (!state.currentUserId) return { ok: false, error: 'გთხოვთ შეხვიდეთ სისტემაში.' };
      if (input.amount <= 0) return { ok: false, error: 'თანხა უნდა იყოს დადებითი.' };

      let contribution: Contribution | undefined;
      let error = 'სურვილი არ არის აქტიური ან ვერ მოიძებნა.';

      setState((s) => {
        const wish = s.wishes.find((w) => w.id === input.wishId);
        if (!wish || wish.status !== 'active') return s;
        if (wish.userId === s.currentUserId) {
          error = 'საკუთარი სურვილის დაფინანსება შეუძლებელია.';
          return s;
        }

        contribution = {
          id: uid('contrib'),
          wishId: input.wishId,
          userId: s.currentUserId!,
          amount: input.amount,
          message: input.message,
          type: 'financial',
          status: 'confirmed',
          createdAt: new Date().toISOString(),
        };

        const alreadySupported = s.contributions.some(
          (c) => c.wishId === input.wishId && c.userId === s.currentUserId,
        );
        const newCollected = Math.min(
          wish.targetAmount,
          wish.collectedAmount + input.amount,
        );
        const completed = newCollected >= wish.targetAmount;
        const updatedWish: Wish = {
          ...wish,
          collectedAmount: newCollected,
          supportersCount: alreadySupported
            ? wish.supportersCount
            : wish.supportersCount + 1,
          status: completed ? 'completed' : wish.status,
          completedAt: completed ? new Date().toISOString() : wish.completedAt,
          thankYouMessage: completed
            ? wish.thankYouMessage || 'მადლობა ყველას, ვინც დამეხმარა ოცნების ახდენაში!'
            : wish.thankYouMessage,
        };

        let encouragements = s.encouragements;
        if (input.message?.trim()) {
          encouragements = [
            {
              id: uid('enc'),
              wishId: input.wishId,
              userId: s.currentUserId!,
              message: input.message.trim(),
              createdAt: new Date().toISOString(),
            },
            ...encouragements,
          ];
        }

        return {
          ...s,
          wishes: s.wishes.map((w) => (w.id === input.wishId ? updatedWish : w)),
          contributions: [contribution!, ...s.contributions],
          encouragements,
          notifications: pushNotification(s.notifications, {
            userId: wish.userId,
            type: 'contribution',
            title: 'ახალი ფინანსური მხარდაჭერა',
            body: `შენს სურვილს დაემატა ${input.amount}₾.`,
            link: `/wishes/${wish.id}`,
          }),
        };
      });

      if (!contribution) return { ok: false, error };
      return { ok: true, contribution };
    },
    [state.currentUserId],
  );

  const contributePhysical = useCallback(
    (input: { wishId: string; message?: string; deliveryNotes?: string }) => {
      if (!state.currentUserId) return { ok: false, error: 'გთხოვთ შეხვიდეთ სისტემაში.' };

      let contribution: Contribution | undefined;
      let error = 'სურვილი არ არის აქტიური ან ვერ მოიძებნა.';

      setState((s) => {
        const wish = s.wishes.find((w) => w.id === input.wishId);
        if (!wish || wish.status !== 'active') return s;
        if (wish.userId === s.currentUserId) {
          error = 'საკუთარი სურვილის ასრულება შეუძლებელია.';
          return s;
        }

        contribution = {
          id: uid('contrib'),
          wishId: input.wishId,
          userId: s.currentUserId!,
          amount: wish.targetAmount,
          message: input.message,
          type: 'physical',
          status: 'pending',
          createdAt: new Date().toISOString(),
          deliveryNotes: input.deliveryNotes,
        };

        const alreadySupported = s.contributions.some(
          (c) => c.wishId === input.wishId && c.userId === s.currentUserId,
        );

        let encouragements = s.encouragements;
        if (input.message?.trim()) {
          encouragements = [
            {
              id: uid('enc'),
              wishId: input.wishId,
              userId: s.currentUserId!,
              message: input.message.trim(),
              createdAt: new Date().toISOString(),
            },
            ...encouragements,
          ];
        }

        return {
          ...s,
          wishes: s.wishes.map((w) =>
            w.id === input.wishId
              ? {
                  ...w,
                  supportersCount: alreadySupported
                    ? w.supportersCount
                    : w.supportersCount + 1,
                }
              : w,
          ),
          contributions: [contribution!, ...s.contributions],
          encouragements,
          notifications: pushNotification(s.notifications, {
            userId: wish.userId,
            type: 'fulfillment',
            title: 'ფიზიკური საჩუქრის განზრახვა',
            body: 'ვინმემ დაადასტურა ფიზიკური საჩუქრის გაგზავნის განზრახვა. დაადასტურე მიღება დაფაზე.',
            link: `/dashboard?tab=deliveries`,
          }),
        };
      });

      if (!contribution) return { ok: false, error };
      return { ok: true, contribution };
    },
    [state.currentUserId],
  );

  const confirmDelivery = useCallback(
    (contributionId: string) => {
      if (!state.currentUserId) {
        return { ok: false, error: 'გთხოვთ შეხვიდეთ სისტემაში.' };
      }

      let ok = false;
      let error = 'მიწოდების დადასტურება ვერ მოხერხდა.';

      setState((s) => {
        const contrib = s.contributions.find((c) => c.id === contributionId);
        if (!contrib || contrib.type !== 'physical' || contrib.status !== 'pending') {
          error = 'მოლოდინში მყოფი ფიზიკური საჩუქარი ვერ მოიძებნა.';
          return s;
        }
        const wish = s.wishes.find((w) => w.id === contrib.wishId);
        if (!wish || wish.userId !== s.currentUserId) {
          error = 'მხოლოდ სურვილის მფლობელს შეუძლია მიწოდების დადასტურება.';
          return s;
        }

        ok = true;
        let notifications = pushNotification(s.notifications, {
          userId: contrib.userId,
          type: 'fulfillment',
          title: 'მიწოდება დადასტურდა',
          body: `"${wish.title}" — მეოცნებემ დაადასტურა საჩუქრის მიღება.`,
          link: `/wishes/${wish.id}`,
        });
        notifications = pushNotification(notifications, {
          userId: wish.userId,
          type: 'fulfillment',
          title: 'სურვილი შესრულდა',
          body: `"${wish.title}" წარმატებით დასრულდა.`,
          link: `/wishes/${wish.id}`,
        });

        return {
          ...s,
          contributions: s.contributions.map((c) =>
            c.id === contributionId
              ? { ...c, status: 'delivered' as const }
              : c,
          ),
          wishes: s.wishes.map((w) =>
            w.id === contrib.wishId
              ? {
                  ...w,
                  status: 'completed' as WishStatus,
                  collectedAmount: w.targetAmount,
                  completedAt: new Date().toISOString(),
                  thankYouMessage:
                    w.thankYouMessage ||
                    'მადლობა! საჩუქარი მივიღე და ძალიან ბედნიერი ვარ.',
                }
              : w,
          ),
          notifications,
        };
      });

      return ok ? { ok: true } : { ok: false, error };
    },
    [state.currentUserId],
  );

  const sendMessage = useCallback(
    (conversationId: string, content: string) => {
      if (!state.currentUserId || !content.trim()) return;
      const msg: Message = {
        id: uid('msg'),
        conversationId,
        senderId: state.currentUserId,
        content: content.trim(),
        createdAt: new Date().toISOString(),
        read: false,
      };
      setState((s) => {
        const conv = s.conversations.find((c) => c.id === conversationId);
        const otherId = conv?.participantIds.find((id) => id !== s.currentUserId);
        return {
          ...s,
          messages: [...s.messages, msg],
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  lastMessageAt: msg.createdAt,
                  lastMessagePreview: msg.content,
                }
              : c,
          ),
          notifications: otherId
            ? pushNotification(s.notifications, {
                userId: otherId,
                type: 'message',
                title: 'ახალი შეტყობინება',
                body: 'გყავს ახალი ანონიმური შეტყობინება.',
                link: '/messages',
              })
            : s.notifications,
        };
      });
    },
    [state.currentUserId],
  );

  const startConversation = useCallback(
    (otherUserId: string, wishId?: string, initialMessage?: string) => {
      if (!state.currentUserId) throw new Error('Unauthorized');
      const existing = state.conversations.find(
        (c) =>
          c.participantIds.includes(state.currentUserId!) &&
          c.participantIds.includes(otherUserId) &&
          (!wishId || c.wishId === wishId),
      );
      if (existing) {
        if (initialMessage) sendMessage(existing.id, initialMessage);
        return existing.id;
      }
      const id = uid('conv');
      const now = new Date().toISOString();
      setState((s) => ({
        ...s,
        conversations: [
          {
            id,
            participantIds: [s.currentUserId!, otherUserId],
            wishId,
            lastMessageAt: now,
            lastMessagePreview: initialMessage?.trim() || 'საუბარი დაიწყო',
          },
          ...s.conversations,
        ],
        messages: initialMessage?.trim()
          ? [
              ...s.messages,
              {
                id: uid('msg'),
                conversationId: id,
                senderId: s.currentUserId!,
                content: initialMessage.trim(),
                createdAt: now,
                read: false,
              },
            ]
          : s.messages,
      }));
      return id;
    },
    [state.currentUserId, state.conversations, sendMessage],
  );

  const markMessagesRead = useCallback(
    (conversationId: string) => {
      if (!state.currentUserId) return;
      setState((s) => ({
        ...s,
        messages: s.messages.map((m) =>
          m.conversationId === conversationId && m.senderId !== s.currentUserId
            ? { ...m, read: true }
            : m,
        ),
      }));
    },
    [state.currentUserId],
  );

  const addEncouragement = useCallback(
    (wishId: string, message: string) => {
      if (!state.currentUserId || !message.trim()) return;
      setState((s) => ({
        ...s,
        encouragements: [
          {
            id: uid('enc'),
            wishId,
            userId: s.currentUserId!,
            message: message.trim(),
            createdAt: new Date().toISOString(),
          },
          ...s.encouragements,
        ],
      }));
    },
    [state.currentUserId],
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) =>
        n.userId === s.currentUserId ? { ...n, read: true } : n,
      ),
    }));
  }, []);

  const reportWish = useCallback((wishId: string) => {
    setState((s) => ({
      ...s,
      wishes: s.wishes.map((w) =>
        w.id === wishId ? { ...w, reportCount: w.reportCount + 1 } : w,
      ),
    }));
  }, []);

  const moderateWish = useCallback((wishId: string, status: WishStatus) => {
    setState((s) => {
      const wish = s.wishes.find((w) => w.id === wishId);
      return {
        ...s,
        wishes: s.wishes.map((w) => (w.id === wishId ? { ...w, status } : w)),
        notifications: wish
          ? pushNotification(s.notifications, {
              userId: wish.userId,
              type: 'wish_status',
              title: 'სურვილის სტატუსი შეიცვალა',
              body: `შენი სურვილის სტატუსი განახლდა ადმინისტრატორის მიერ.`,
              link: `/wishes/${wishId}`,
            })
          : s.notifications,
      };
    });
  }, []);

  const getUserById = useCallback(
    (id: string) => state.users.find((u) => u.id === id),
    [state.users],
  );

  const getWishById = useCallback(
    (id: string) => state.wishes.find((w) => w.id === id),
    [state.wishes],
  );

  const value: AppContextValue = {
    ...state,
    currentUser,
    isAdmin,
    login,
    register,
    logout,
    updateProfile,
    resetPassword,
    createWish,
    updateWish,
    deleteWish,
    cancelWish,
    contributeFinancial,
    contributePhysical,
    confirmDelivery,
    sendMessage,
    startConversation,
    markMessagesRead,
    addEncouragement,
    markNotificationRead,
    markAllNotificationsRead,
    reportWish,
    moderateWish,
    getUserById,
    getWishById,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
