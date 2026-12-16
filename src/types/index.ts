export type FulfillmentType = 'physical' | 'financial' | 'both';
export type WishStatus = 'pending' | 'active' | 'completed' | 'cancelled' | 'rejected' | 'suspended';
export type WishCategory =
  | 'განათლება'
  | 'ტექნოლოგია'
  | 'ოჯახი'
  | 'მოგზაურობა'
  | 'ჯანმრთელობა'
  | 'ჰობი'
  | 'შთაბეჭდილებები'
  | 'სხვა';

export type NotificationType =
  | 'message'
  | 'contribution'
  | 'fulfillment'
  | 'wish_status'
  | 'system';

export interface User {
  id: string;
  email: string;
  password: string;
  anonymousUsername: string;
  avatarSeed: number;
  role: 'user' | 'admin';
  createdAt: string;
  city?: string;
}

export interface Wish {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: WishCategory;
  fulfillmentType: FulfillmentType;
  targetAmount: number;
  collectedAmount: number;
  supportersCount: number;
  status: WishStatus;
  city?: string;
  showCity: boolean;
  imageUrl?: string;
  productDetails?: string;
  notes?: string;
  thankYouMessage?: string;
  createdAt: string;
  completedAt?: string;
  reportCount: number;
}

export interface Contribution {
  id: string;
  wishId: string;
  userId: string;
  amount: number;
  message?: string;
  type: 'financial' | 'physical';
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  createdAt: string;
  deliveryNotes?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participantIds: [string, string];
  wishId?: string;
  lastMessageAt: string;
  lastMessagePreview: string;
}

export interface Encouragement {
  id: string;
  wishId: string;
  userId: string;
  message: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface Testimonial {
  id: string;
  anonymousUsername: string;
  text: string;
  role: 'dreamer' | 'maker';
}

export type SortOption = 'newest' | 'most_supported' | 'closest';

export interface WishFilters {
  search: string;
  category: WishCategory | 'all';
  fulfillmentType: FulfillmentType | 'all';
  sort: SortOption;
}

export interface AuthSession {
  userId: string;
  token: string;
}
