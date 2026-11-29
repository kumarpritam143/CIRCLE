import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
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
import { getConversations, getMessages, sendMessage, type ConversationData, type MessageData } from "../services/api";
import { useAuth } from "../context/useAuth";

export default function Messages() {
  const { user } = useAuth();
  const location = useLocation();
  const requestedUserId = (location.state as { userId?: string } | null)?.userId;
  const [conversations, setConversations] = useState<ConversationData[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [message, setMessage] = useState("");
  const [chatSearch, setChatSearch] = useState("");
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getConversations()
      .then((items) => {
        if (!active) return;
        setConversations(items);
        const requested = items.find((item) => item.person?.id === requestedUserId);
        setActiveChatId((current) =>
          requested?.id ??
          (current && items.some((item) => item.id === current) ? current : items[0]?.id ?? null)
        );
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load conversations.");
      })
      .finally(() => {
        if (active) setLoadingConversations(false);
      });

    return () => {
      active = false;
    };
  }, [requestedUserId]);

  const activeConversation = conversations.find((item) => item.id === activeChatId) ?? null;

  useEffect(() => {
    if (!activeChatId) {
      return;
    }

    let active = true;
    getMessages(activeChatId)
      .then((items) => {
        if (active) {
          setMessages(items);
          setError(null);
          setConversations((previous) =>
            previous.map((conversation) =>
              conversation.id === activeChatId ? { ...conversation, unreadCount: 0 } : conversation
            )
          );
        }
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load messages.");
      })
      .finally(() => {
        if (active) setLoadingMessages(false);
      });

    return () => {
      active = false;
    };
  }, [activeChatId]);

  const filteredConversations = useMemo(() => conversations.filter((conversation) => {
    const personName = conversation.person?.displayName ?? "";
    const latestText = conversation.lastMessage?.text ?? "";
    return `${personName} ${latestText}`.toLowerCase().includes(chatSearch.toLowerCase());
  }), [conversations, chatSearch]);

  const handleSendMessage = async () => {
    const text = message.trim();
    if (!text || !activeChatId || sending) return;

    setSending(true);
    setError(null);
    try {
      await sendMessage(activeChatId, text);
      setMessage("");
      const [updatedMessages, updatedConversations] = await Promise.all([
        getMessages(activeChatId),
        getConversations(),
      ]);
      setMessages(updatedMessages);
      setConversations(updatedConversations);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Could not send message.");
    } finally {
      setSending(false);
    }
  };

  const isMine = (item: MessageData) =>
    typeof item.sender === "string" ? item.sender === user?._id : item.sender?._id === user?._id;

  return (
    <div>
      <PageHeader title="Messages" subtitle="Stay connected with your people." />
      {error && <p role="alert" className="mb-4 text-sm text-rose-300">{error}</p>}

      <Card className="grid min-h-[650px] overflow-hidden lg:grid-cols-[300px_1fr]">
        <div className="border-b border-white/10 lg:border-b-0 lg:border-r">
          <div className="border-b border-white/10 p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-semibold">Conversations</h2>
              <span className="text-xs text-gray-500">{conversations.length} chats</span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={17} />
              <input
                value={chatSearch}
                onChange={(event) => setChatSearch(event.target.value)}
                placeholder="Search chats..."
                aria-label="Search conversations"
                className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-10 pr-3 text-sm outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto p-3 lg:block lg:space-y-1">
            {filteredConversations.map((conversation) => {
              const person = conversation.person;
              if (!person) return null;
              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setLoadingMessages(true);
                    setActiveChatId(conversation.id);
                  }}
                  className={`flex min-w-[210px] items-center gap-3 rounded-xl p-3 text-left transition lg:w-full ${
                    activeChatId === conversation.id ? "bg-purple-500/15" : "hover:bg-white/5"
                  }`}
                >
                  <Avatar name={person.displayName} photoURL={person.photoURL} online={person.isOnline} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold">{person.displayName}</p>
                      <span className="hidden shrink-0 text-[10px] text-gray-600 lg:block">
                        {conversation.lastMessage?.createdAt
                          ? new Date(conversation.lastMessage.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
                          : ""}
                      </span>
                    </div>
                    <p className="truncate text-xs text-gray-500">{conversation.lastMessage?.text ?? "Start a conversation"}</p>
                  </div>
                  {conversation.unreadCount > 0 && (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-purple-600 px-1 text-[10px]">
                      {conversation.unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
            {!loadingConversations && filteredConversations.length === 0 && (
              <p className="px-3 py-5 text-center text-xs text-gray-500">
                {conversations.length ? "No conversations match that search." : "Your accepted connections will appear here."}
              </p>
            )}
            {loadingConversations && <p className="px-3 py-5 text-center text-xs text-gray-500">Loading chats…</p>}
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          {activeConversation?.person ? (
            <>
              <div className="flex items-center justify-between border-b border-white/10 p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={activeConversation.person.displayName} photoURL={activeConversation.person.photoURL} online={activeConversation.person.isOnline} />
                  <div>
                    <p className="text-sm font-semibold">{activeConversation.person.displayName}</p>
                    <p className={`text-xs ${activeConversation.person.isOnline ? "text-emerald-400" : "text-gray-500"}`}>
                      {activeConversation.person.isOnline ? "Online" : "Offline"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 text-gray-400">
                  <button type="button" aria-label="Start voice call" title="Voice call" className="rounded-lg p-2 hover:bg-white/5 hover:text-white"><Phone size={18} /></button>
                  <button type="button" aria-label="Start video call" title="Video call" className="rounded-lg p-2 hover:bg-white/5 hover:text-white"><Video size={19} /></button>
                  <button type="button" aria-label="More conversation options" title="More options" className="rounded-lg p-2 hover:bg-white/5 hover:text-white"><MoreVertical size={19} /></button>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
                {loadingMessages && <p className="text-center text-xs text-gray-500">Loading messages…</p>}
                {!loadingMessages && messages.length === 0 && (
                  <p className="my-auto text-center text-sm text-gray-500">Say hello and start the conversation.</p>
                )}
                {messages.map((item) => {
                  const mine = isMine(item);
                  return (
                    <div
                      key={item._id}
                      className={`max-w-[80%] rounded-2xl p-4 text-sm ${
                        mine ? "self-end rounded-br-sm bg-purple-600" : "self-start rounded-bl-sm bg-white/5"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{item.text}</p>
                      <time className={`mt-2 block text-[10px] ${mine ? "text-purple-200/70" : "text-gray-500"}`}>
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                      </time>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 border-t border-white/10 p-3 sm:p-4">
                <button type="button" disabled className="hidden text-gray-500 sm:block" aria-label="Attachments are not available yet"><Paperclip size={19} /></button>
                <input
                  aria-label={`Message ${activeConversation.person.displayName}`}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void handleSendMessage();
                    }
                  }}
                  placeholder="Write a message..."
                  maxLength={2000}
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
                <button type="button" disabled className="text-gray-500" aria-label="Emoji picker is not available yet"><Smile size={19} /></button>
                <button
                  type="button"
                  onClick={() => void handleSendMessage()}
                  disabled={!message.trim() || sending}
                  className="rounded-xl bg-purple-600 p-3 text-white hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>
              </div>
            </>
          ) : (
            <div className="grid flex-1 place-items-center p-8 text-center">
              <div>
                <h2 className="font-semibold">No conversation selected</h2>
                <p className="mt-2 text-sm text-gray-500">Connect with someone to start a conversation.</p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
