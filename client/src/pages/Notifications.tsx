import { useEffect, useState } from "react";
import {
  Heart,
  MessageCircle,
  Users,
  CalendarDays,
  CheckCheck,
  Bell,
  Image,
  MessageSquareText,
} from "lucide-react";

import { Avatar, Card, PageHeader } from "../components/UI";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationData,
} from "../services/api";

const icons = {
  like: Heart,
  message: MessageCircle,
  follow: Users,
  plan: CalendarDays,
  moment: Image,
  comment: MessageSquareText,
};

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [filter, setFilter] = useState<"All" | "Unread">("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getNotifications()
      .then((items) => {
        if (active) {
          setNotifications(items);
          setError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load notifications.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = notifications.filter((item) => !item.readAt).length;
  const visibleNotifications = notifications.filter((item) => filter === "All" || !item.readAt);

  const markAllRead = async () => {
    setUpdatingId("all");
    setError(null);
    try {
      await markAllNotificationsRead();
      setNotifications((previous) => previous.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString() })));
    } catch (markError) {
      setError(markError instanceof Error ? markError.message : "Could not mark notifications as read.");
    } finally {
      setUpdatingId(null);
    }
  };

  const markRead = async (notification: NotificationData) => {
    if (notification.readAt) return;
    setUpdatingId(notification._id);
    setError(null);
    try {
      const updated = await markNotificationRead(notification._id);
      setNotifications((previous) => previous.map((item) => item._id === notification._id
        ? { ...item, readAt: updated.readAt ?? new Date().toISOString() }
        : item
      ));
    } catch (markError) {
      setError(markError instanceof Error ? markError.message : "Could not mark notification as read.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay updated with everything happening in your circle."
        action={
          <button
            type="button"
            onClick={() => void markAllRead()}
            disabled={unreadCount === 0 || updatingId !== null}
            className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 disabled:opacity-40"
          >
            <CheckCheck size={17} /> Mark all read
          </button>
        }
      />

      {error && <p role="alert" className="mb-4 text-sm text-rose-300">{error}</p>}

      <div className="mx-auto max-w-4xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Your activity</p>
            <p className="mt-1 text-xs text-gray-500">{unreadCount} unread updates</p>
          </div>
          <div className="flex rounded-xl border border-white/10 bg-[#151421] p-1">
            {(["All", "Unread"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                aria-pressed={filter === option}
                className={`rounded-lg px-3 py-2 text-xs transition ${
                  filter === option ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                {option}{option === "Unread" ? ` (${unreadCount})` : ""}
              </button>
            ))}
          </div>
        </div>
        <Card className="overflow-hidden">
          {loading ? (
            <p className="px-5 py-12 text-center text-sm text-gray-400">Loading notifications…</p>
          ) : visibleNotifications.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <CheckCheck className="mx-auto mb-3 text-emerald-400" size={26} />
              <p className="text-sm font-semibold">You’re all caught up</p>
              <p className="mt-1 text-xs text-gray-500">There are no updates in this view right now.</p>
            </div>
          ) : visibleNotifications.map((notification) => {
            const Icon = icons[notification.type];
            const actorName = notification.actor?.displayName || "CIRCLE";
            const isRead = Boolean(notification.readAt);

            return (
              <div
                key={notification._id}
                className={`flex items-start gap-3 border-b border-white/5 p-4 last:border-0 sm:items-center sm:gap-4 sm:p-5 ${
                  !isRead ? "bg-purple-500/[0.05]" : ""
                }`}
              >
                {notification.type === "plan" ? (
                  <div className="shrink-0 rounded-full bg-purple-500/15 p-3 text-purple-400">
                    <CalendarDays size={21} />
                  </div>
                ) : (
                  <Avatar name={actorName} photoURL={notification.actor?.photoURL} size="md" />
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <span className="font-semibold">{actorName}</span>{" "}
                    <span className="text-gray-400">{notification.text}</span>
                  </p>
                  <p className="mt-2 text-xs text-gray-500">{new Date(notification.createdAt).toLocaleString()}</p>
                </div>

                <button
                  type="button"
                  disabled={isRead || updatingId === notification._id}
                  onClick={() => void markRead(notification)}
                  className="shrink-0 rounded-lg p-2 text-purple-400 hover:bg-white/5 disabled:cursor-default disabled:opacity-40"
                  aria-label={isRead ? "Notification read" : `Mark ${actorName}'s notification as read`}
                  title={isRead ? "Read" : "Mark as read"}
                >
                  <Icon size={19} />
                </button>

                {!isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-purple-400" />}
              </div>
            );
          })}
        </Card>

        {filter === "All" && (
          <div className="mt-8 flex flex-col items-center text-center text-gray-500">
            <Bell size={28} className="mb-2 opacity-40" />
            <p className="text-xs">That’s everything for now.</p>
          </div>
        )}
      </div>
    </div>
  );
}
