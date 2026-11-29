
import { useState } from "react";
import {
  Heart,
  MessageCircle,
  Users,
  CalendarDays,
  CheckCheck,
  Bell,
} from "lucide-react";

import { Avatar, Card, PageHeader } from "../components/UI";

const initialNotifications = [
  { id: 1, name: "Ananya Roy", text: "liked your profile", time: "5 minutes ago", type: "like", read: false },
  { id: 2, name: "Aarav Sharma", text: "sent you a message", time: "30 minutes ago", type: "message", read: false },
  { id: 3, name: "Meera Singh", text: "started following you", time: "2 hours ago", type: "follow", read: true },
  { id: 4, name: "Weekend Cafe Meetup", text: "starts tomorrow", time: "Yesterday", type: "plan", read: true },
  { id: 5, name: "Sneha Gupta", text: "liked your moment", time: "Yesterday", type: "like", read: true },
];

const icons = {
  like: Heart,
  message: MessageCircle,
  follow: Users,
  plan: CalendarDays,
};

export default function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState<"All" | "Unread">("All");
  const unreadCount = notifications.filter((item) => !item.read).length;
  const visibleNotifications = notifications.filter((item) =>
    filter === "All" || !item.read
  );

  const markAllRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay updated with everything happening in your circle."
        action={
          <button
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300"
          >
            <CheckCheck size={17} /> Mark all read
          </button>
        }
      />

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
          {visibleNotifications.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <CheckCheck className="mx-auto mb-3 text-emerald-400" size={26} />
              <p className="text-sm font-semibold">You’re all caught up</p>
              <p className="mt-1 text-xs text-gray-500">There are no unread updates right now.</p>
            </div>
          ) : visibleNotifications.map((notification) => {
            const Icon = icons[notification.type as keyof typeof icons];

            return (
              <div
                key={notification.id}
                className={`flex items-start gap-3 border-b border-white/5 p-4 last:border-0 sm:items-center sm:gap-4 sm:p-5 ${
                  !notification.read ? "bg-purple-500/[0.05]" : ""
                }`}
              >
                {notification.type === "plan" ? (
                  <div className="shrink-0 rounded-full bg-purple-500/15 p-3 text-purple-400">
                    <CalendarDays size={21} />
                  </div>
                ) : (
                  <Avatar name={notification.name} size="md" />
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <span className="font-semibold">{notification.name}</span>{" "}
                    <span className="text-gray-400">{notification.text}</span>
                  </p>
                  <p className="mt-2 text-xs text-gray-500">{notification.time}</p>
                </div>

                <button
                  type="button"
                  disabled={notification.read}
                  onClick={() => setNotifications((previous) =>
                    previous.map((item) => item.id === notification.id ? { ...item, read: true } : item)
                  )}
                  className="shrink-0 rounded-lg p-2 text-purple-400 hover:bg-white/5 disabled:cursor-default disabled:opacity-40"
                  aria-label={notification.read ? "Notification read" : `Mark ${notification.name}'s notification as read`}
                  title={notification.read ? "Read" : "Mark as read"}
                >
                  <Icon size={19} />
                </button>

                {!notification.read && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-purple-400" />
                )}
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
