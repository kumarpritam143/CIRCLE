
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
            className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300"
          >
            <CheckCheck size={17} /> Mark all read
          </button>
        }
      />

      <div className="mx-auto max-w-4xl">
        <Card className="overflow-hidden">
          {notifications.map((notification) => {
            const Icon = icons[notification.type as keyof typeof icons];

            return (
              <div
                key={notification.id}
                className={`flex items-center gap-4 border-b border-white/5 p-5 last:border-0 ${
                  !notification.read ? "bg-purple-500/[0.05]" : ""
                }`}
              >
                {notification.type === "plan" ? (
                  <div className="rounded-full bg-purple-500/15 p-3 text-purple-400">
                    <CalendarDays size={21} />
                  </div>
                ) : (
                  <Avatar name={notification.name} size="lg" />
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <span className="font-semibold">{notification.name}</span>{" "}
                    <span className="text-gray-400">{notification.text}</span>
                  </p>
                  <p className="mt-2 text-xs text-gray-500">{notification.time}</p>
                </div>

                <Icon className="shrink-0 text-purple-400" size={19} />

                {!notification.read && (
                  <span className="h-2 w-2 shrink-0 rounded-full bg-purple-400" />
                )}
              </div>
            );
          })}
        </Card>

        <div className="mt-8 flex flex-col items-center text-center text-gray-500">
          <Bell size={28} className="mb-2 opacity-40" />
          <p className="text-xs">You're all caught up with your activity.</p>
        </div>
      </div>
    </div>
  );
}
