import { apiClient } from "./client";

export type NotificationType =
  | "APPROVAL_ASSIGNED"
  | "APPROVAL_STATUS_CHANGED"
  | "CONTRACT_STATUS_CHANGED";

export type Notification = {
  id: string;
  userId: string;
  organizationId: string;
  notificationType: NotificationType;
  title: string;
  message: string;
  entityType: string;
  entityId: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
};

export type NotificationListResponse = {
    data: Notification[],
    meta: {
        page: number,
        limit: number,
        total: number,
        totalPages: number,
        unreadCount: number
    }
}

export async function getNotifications(
    page = 1,
    limit = 20
): Promise<NotificationListResponse> {
    return apiClient<NotificationListResponse>(`/notifications?page=${page}&limit=${limit}`);
}

export async function markNotificationAsRead(id: string): Promise<Notification> {
    return apiClient<Notification>(`/notifications/${id}/read`, { method: "PATCH" });
}

export type MarkAllAsReadRespone = {
    message: string,
    count: number
}

export async function markAllNotificationsAsRead(): Promise<MarkAllAsReadRespone> {
    return apiClient<MarkAllAsReadRespone>("/notifications/read-all", { method: "PATCH" });
}