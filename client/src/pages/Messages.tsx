
import { useState } from "react";
import {
  Search,
  Send,
  Phone,
  Video,
  MoreVertical,
  Paperclip,
  Smile,
} from "lucide-react";

import { Avatar, Card, PageHeader } from "../components/UI";

const conversations = [
  { name: "Ananya Roy", message: "That sounds like a great plan!", time: "10:42 AM" },
  { name: "Aarav Sharma", message: "Let's catch up this weekend.", time: "Yesterday" },
  { name: "Meera Singh", message: "Thanks for connecting!", time: "Yesterday" },
  { name: "Sneha Gupta", message: "I love photography too.", time: "Monday" },
];

export default function Messages() {
  const [activeChat, setActiveChat] = useState("Ananya Roy");
  const [message, setMessage] = useState("");
  const [sentMessages, setSentMessages] = useState<string[]>([]);

  const sendMessage = () => {
    if (!message.trim()) return;

    setSentMessages((previous) => [...previous, message.trim()]);
    setMessage("");
  };

  return (
    <div>
      <PageHeader
        title="Messages"
        subtitle="Stay connected with your people."
      />

      <Card className="grid min-h-[650px] overflow-hidden lg:grid-cols-[300px_1fr]">
        <div className="border-b border-white/10 lg:border-b-0 lg:border-r">
          <div className="border-b border-white/10 p-5">
            <h2 className="mb-4 font-semibold">Conversations</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={17} />
              <input
                placeholder="Search chats..."
                className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-10 pr-3 text-sm outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto p-3 lg:block lg:space-y-1">
            {conversations.map((chat) => (
              <button
                key={chat.name}
                onClick={() => setActiveChat(chat.name)}
                className={`flex min-w-[210px] items-center gap-3 rounded-xl p-3 text-left transition lg:w-full ${
                  activeChat === chat.name
                    ? "bg-purple-500/15"
                    : "hover:bg-white/5"
                }`}
              >
                <Avatar name={chat.name} online />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{chat.name}</p>
                  <p className="truncate text-xs text-gray-500">{chat.message}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between border-b border-white/10 p-4">
            <div className="flex items-center gap-3">
              <Avatar name={activeChat} online />
              <div>
                <p className="text-sm font-semibold">{activeChat}</p>
                <p className="text-xs text-emerald-400">Online</p>
              </div>
            </div>

            <div className="flex gap-3 text-gray-400">
              <Phone size={18} />
              <Video size={19} />
              <MoreVertical size={19} />
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-end gap-4 overflow-y-auto p-5">
            <div className="mx-auto mb-5 rounded-full bg-white/5 px-4 py-2 text-xs text-gray-500">
              Today
            </div>

            <div className="max-w-[80%] self-start rounded-2xl rounded-bl-sm bg-white/5 p-4 text-sm">
              Hey! Great to connect with you.
            </div>

            <div className="max-w-[80%] self-end rounded-2xl rounded-br-sm bg-purple-600 p-4 text-sm">
              Hey! Likewise. How's your day going?
            </div>

            <div className="max-w-[80%] self-start rounded-2xl rounded-bl-sm bg-white/5 p-4 text-sm">
              That sounds like a great plan!
            </div>

            {sentMessages.map((text, index) => (
              <div
                key={index}
                className="max-w-[80%] self-end rounded-2xl rounded-br-sm bg-purple-600 p-4 text-sm"
              >
                {text}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 border-t border-white/10 p-3 sm:p-4">
            <button className="hidden text-gray-400 sm:block"><Paperclip size={19} /></button>
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Write a message..."
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-purple-500"
            />
            <button className="text-gray-400"><Smile size={19} /></button>
            <button
              onClick={sendMessage}
              className="rounded-xl bg-purple-600 p-3 text-white hover:bg-purple-500"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
