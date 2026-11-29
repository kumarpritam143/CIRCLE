import { auth } from "../config/firebase";

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

export interface ApiUser {
  _id?: string;
  id?: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  bio?: string;
  city?: string;
  profession?: string;
  education?: string;
  interests?: string[];
  languages?: string[];
  lookingFor?: string;
  preferredMeetup?: string;
  availability?: string;
  isOnline?: boolean;
  createdAt?: string;
  notificationPreferences?: NotificationPreferences;
  privacy?: PrivacySettings;
  security?: SecuritySettings;
  appearance?: AppearanceSettings;
}

export interface ProfileUpdate {
  displayName?: string;
  bio?: string;
  city?: string;
  profession?: string;
  education?: string;
  interests?: string[];
  languages?: string[];
  lookingFor?: string;
  preferredMeetup?: string;
  availability?: string;
}

export interface PublicProfile extends ApiUser {
  id: string;
  displayName: string;
}

export interface DashboardData {
  stats: {
    connections: number;
    profileLikes: number;
    upcomingPlans: number;
    unreadMessages: number;
    moments: number;
    unreadNotifications: number;
  };
  profileCompletion: number;
  suggestedPeople: PublicProfile[];
  upcomingPlans: PlanData[];
  recentActivity: NotificationData[];
}

export interface ConnectionData {
  id: string;
  matchedAt: string;
  person: PublicProfile;
}

export interface IncomingLikeData {
  id: string;
  createdAt: string;
  person: PublicProfile;
}

export interface PlanData {
  _id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  city: string;
  capacity: number;
  attendees: Array<string | { _id: string }>;
  host: string | { _id: string; displayName: string; photoURL?: string };
  imageURL?: string;
}

export interface MomentComment {
  id: string;
  text: string;
  createdAt: string;
  author: { id: string; displayName: string; photoURL?: string } | null;
}

export interface MomentData {
  id: string;
  text: string;
  imageURL: string;
  createdAt: string;
  likesCount: number;
  likedByMe: boolean;
  author: { id: string; displayName: string; photoURL?: string; city?: string } | null;
  comments: MomentComment[];
}

export interface ConversationData {
  id: string;
  person: { id: string; displayName: string; photoURL?: string; isOnline: boolean } | null;
  lastMessage: { text: string; senderId: string; createdAt: string } | null;
  unreadCount: number;
  updatedAt: string;
}

export interface MessageData {
  _id: string;
  text: string;
  sender: string | { _id: string; displayName: string; photoURL?: string };
  createdAt: string;
  readAt: string | null;
}

export interface NotificationData {
  _id: string;
  actor: { _id: string; displayName: string; photoURL?: string } | null;
  type: "like" | "message" | "follow" | "plan" | "moment" | "comment";
  text: string;
  resourceId: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPreferences {
  matches: boolean;
  messages: boolean;
  followers: boolean;
  plans: boolean;
  email: boolean;
}

export interface PrivacySettings {
  showOnline: boolean;
  publicProfile: boolean;
  showLocation: boolean;
  discoverable: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  loginNotifications: boolean;
}

export interface AppearanceSettings {
  language: string;
  theme: "dark" | "light" | "system";
}

export interface UserSettings {
  notificationPreferences: NotificationPreferences;
  privacy: PrivacySettings;
  security: SecuritySettings;
  appearance: AppearanceSettings;
}

export interface UserSettingsPatch {
  notificationPreferences?: Partial<NotificationPreferences>;
  privacy?: Partial<PrivacySettings>;
  security?: Partial<SecuritySettings>;
  appearance?: Partial<AppearanceSettings>;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error("VITE_API_URL is not configured");
  }

  const token = await auth.currentUser?.getIdToken();
  if (!token) {
    throw new Error("Sign in to continue.");
  }

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;

  const payload = await response.json() as ApiResponse<T> & { message?: string };
  if (!response.ok || !payload.success) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }
  return payload.data;
}

function jsonBody(value: unknown): string {
  return JSON.stringify(value);
}

export async function checkBackend() {
  if (!API_URL) throw new Error("VITE_API_URL is not configured");
  const response = await fetch(`${API_URL}/health`);
  if (!response.ok) throw new Error("Backend connection failed");
  return response.json();
}

export const verifySession = () =>
  apiRequest<ApiUser>("/auth/verify", { method: "POST" });

export const getDashboard = () => apiRequest<DashboardData>("/dashboard");
export const getMyProfile = () => apiRequest<ApiUser>("/users/me");
export const updateMyProfile = (changes: ProfileUpdate) =>
  apiRequest<ApiUser>("/users/me", { method: "PATCH", body: jsonBody(changes) });
export const getPublicProfile = (id: string) =>
  apiRequest<PublicProfile>(`/users/${encodeURIComponent(id)}`);

export function getDiscoverUsers(filters: {
  search?: string;
  interest?: string;
  onlineOnly?: boolean;
} = {}) {
  const query = new URLSearchParams();
  if (filters.search) query.set("search", filters.search);
  if (filters.interest) query.set("interest", filters.interest);
  if (filters.onlineOnly) query.set("onlineOnly", "true");
  const queryString = query.toString();
  return apiRequest<PublicProfile[]>(`/users/discover${queryString ? `?${queryString}` : ""}`);
}

export const getConnections = () => apiRequest<ConnectionData[]>("/connections");
export const getIncomingLikes = () => apiRequest<IncomingLikeData[]>("/connections/likes");
export const connectToUser = (userId: string) =>
  apiRequest<{ status: "pending" | "accepted"; connectionId: string }>(
    `/connections/${encodeURIComponent(userId)}`,
    { method: "POST" }
  );
export const respondToConnection = (connectionId: string, action: "accept" | "decline") =>
  apiRequest<{ id: string; status: string }>(
    `/connections/${encodeURIComponent(connectionId)}`,
    { method: "PATCH", body: jsonBody({ action }) }
  );
export const removeConnection = (userId: string) =>
  apiRequest<void>(`/connections/${encodeURIComponent(userId)}`, { method: "DELETE" });

export function getPlans(filters: { category?: string; search?: string; city?: string } = {}) {
  const query = new URLSearchParams();
  if (filters.category) query.set("category", filters.category);
  if (filters.search) query.set("search", filters.search);
  if (filters.city) query.set("city", filters.city);
  const queryString = query.toString();
  return apiRequest<PlanData[]>(`/plans${queryString ? `?${queryString}` : ""}`);
}
export const getPlan = (id: string) =>
  apiRequest<PlanData>(`/plans/${encodeURIComponent(id)}`);
export const createPlan = (input: Omit<PlanData, "_id" | "attendees" | "host">) =>
  apiRequest<PlanData>("/plans", { method: "POST", body: jsonBody(input) });
export const updatePlan = (id: string, changes: Partial<PlanData>) =>
  apiRequest<PlanData>(`/plans/${encodeURIComponent(id)}`, { method: "PATCH", body: jsonBody(changes) });
export const deletePlan = (id: string) =>
  apiRequest<void>(`/plans/${encodeURIComponent(id)}`, { method: "DELETE" });
export const joinPlan = (id: string) =>
  apiRequest<PlanData>(`/plans/${encodeURIComponent(id)}/join`, { method: "POST" });
export const leavePlan = (id: string) =>
  apiRequest<PlanData>(`/plans/${encodeURIComponent(id)}/join`, { method: "DELETE" });

export const getMoments = () => apiRequest<MomentData[]>("/moments");
export const createMoment = (input: { text: string; imageURL?: string }) =>
  apiRequest<unknown>("/moments", { method: "POST", body: jsonBody(input) });
export const updateMoment = (id: string, changes: { text?: string; imageURL?: string }) =>
  apiRequest<unknown>(`/moments/${encodeURIComponent(id)}`, { method: "PATCH", body: jsonBody(changes) });
export const deleteMoment = (id: string) =>
  apiRequest<void>(`/moments/${encodeURIComponent(id)}`, { method: "DELETE" });
export const setMomentLike = (id: string, liked: boolean) =>
  apiRequest<unknown>(`/moments/${encodeURIComponent(id)}/like`, {
    method: "PUT",
    body: jsonBody({ liked }),
  });
export const addMomentComment = (id: string, text: string) =>
  apiRequest<unknown>(`/moments/${encodeURIComponent(id)}/comments`, {
    method: "POST",
    body: jsonBody({ text }),
  });
export const deleteMomentComment = (momentId: string, commentId: string) =>
  apiRequest<void>(
    `/moments/${encodeURIComponent(momentId)}/comments/${encodeURIComponent(commentId)}`,
    { method: "DELETE" }
  );

export const getConversations = () =>
  apiRequest<ConversationData[]>("/messages/conversations");
export const getMessages = (conversationId: string) =>
  apiRequest<MessageData[]>(`/messages/conversations/${encodeURIComponent(conversationId)}/messages`);
export const sendMessage = (conversationId: string, text: string) =>
  apiRequest<MessageData>(
    `/messages/conversations/${encodeURIComponent(conversationId)}/messages`,
    { method: "POST", body: jsonBody({ text }) }
  );

export function getNotifications(unreadOnly = false) {
  const query = unreadOnly ? "?unreadOnly=true" : "";
  return apiRequest<NotificationData[]>(`/notifications${query}`);
}
export const markNotificationRead = (id: string) =>
  apiRequest<{ _id: string; readAt: string | null }>(`/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
export const markAllNotificationsRead = () =>
  apiRequest<{ updatedCount: number }>("/notifications/read-all", { method: "PATCH" });

export const getSettings = () => apiRequest<UserSettings>("/users/me/settings");
export const updateSettings = (changes: UserSettingsPatch) =>
  apiRequest<UserSettings>("/users/me/settings", { method: "PATCH", body: jsonBody(changes) });
