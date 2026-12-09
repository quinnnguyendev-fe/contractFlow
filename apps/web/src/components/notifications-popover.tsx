"use client";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type Notification as AppNotification,
} from "@/lib/api/notifications";
import { useEffect, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./ui/popover";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "./ui/button";

export function NotificationsPopover() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getNotifications()
      .then((response) => {
        if (cancelled) return;

        setNotifications(response.data);
        setUnreadCount(response.meta.unreadCount);
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setError(
          err instanceof Error ? err.message : "Failed to load notifications",
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleMarkAsRead(id: string) {
    try {
      const updated = await markNotificationAsRead(id);

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id ? updated : notification,
        ),
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update notification.",
      );
    }
  }

  async function handleMarkAllAsRead() {
    try {
      await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          isRead: true,
          readAt: notification.readAt ?? new Date().toISOString(),
        })),
      );

      setUnreadCount(0);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to update notifications.",
      );
    }
  }

  return (
    <Popover>
      <PopoverTrigger
        className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        aria-label="Notifications"
      >
        <Bell className="size-5" />

        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="end" side="bottom" className="w-[360px] p-0">
        <PopoverHeader className="border-b p-4">
          <div className="flex items-center justify-between">
            <PopoverTitle className="text-base">Notifications</PopoverTitle>

            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMarkAllAsRead}
                className="h-auto gap-1 px-2 py-1 text-xs"
              >
                <CheckCheck className="size-4" />
                Mark all as read
              </Button>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            {unreadCount} unread notifications.
          </p>
        </PopoverHeader>

        <div className="max-h-[400px] overflow-y-auto">
          {loading ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              Loading notifications...
            </p>
          ) : error ? (
            <p className="p-6 text-center text-sm text-destructive">{error}</p>
          ) : notifications.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              You&apos;re all caught up!
            </p>
          ) : (
            notifications.map((notification) => (
              <button
                type="button"
                key={notification.id}
                onClick={() =>
                  !notification.isRead && handleMarkAsRead(notification.id)
                }
                className="w-full border-b px-4 py-3 text-left transition-colors hover:bg-muted/50"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${
                      notification.isRead ? "invisible" : "bg-foreground"
                    }`}
                  />

                  <div className="min-w-0 flex-1 space-y-1">
                    <p
                      className={`text-sm ${
                        notification.isRead
                          ? "font-normal text-muted-foreground"
                          : "font-semibold text-foreground"
                      }`}
                    >
                      {notification.title}
                    </p>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {notification.message}
                    </p>

                    <p className="text-xs text-muted-foreground/70">
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
