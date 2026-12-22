
import api from "./api";

export interface AdminNotification {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  type?: string;
}

type ApiRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is ApiRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function extractNotifications(payload: unknown): AdminNotification[] {
  let current = payload;

  for (let i = 0; i < 5; i++) {
    if (Array.isArray(current)) {
      return current as AdminNotification[];
    }

    if (!isRecord(current)) break;

    if (Array.isArray(current.notifications)) {
      return current.notifications as AdminNotification[];
    }

    current =
      current.data ??
      current.results ??
      current.items;
  }

  return [];
}

function extractCount(payload: unknown): number {
  let current = payload;

  for (let i = 0; i < 5; i++) {
    if (typeof current === "number") return current;

    if (!isRecord(current)) break;

    const count =
      current.unreadCount ??
      current.count ??
      current.totalUnread;

    if (typeof count === "number") return count;

    current = current.data;
  }

  return 0;
}

export const getNotifications = async (
  page = 1,
  limit = 10
): Promise<AdminNotification[]> => {
  const response = await api.get("/notifications", {
    params: { page, limit },
  });

  return extractNotifications(response.data);
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  const response = await api.get("/notifications/unread-count");

  return extractCount(response.data);
};

export const markNotificationAsRead = async (
  id: string
): Promise<void> => {
  await api.patch(
    `/notifications/${encodeURIComponent(id)}/read`
  );
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  await api.patch("/notifications/read-all");
};

export const clearAllNotifications = async (): Promise<void> => {
  await api.delete("/notifications");
};
