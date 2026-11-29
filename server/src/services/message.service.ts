import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import type { UserDocument } from "../models/User.js";
import { HttpError } from "../utils/errors.js";
import { createNotification } from "./notification.service.js";

export async function listConversations(user: UserDocument) {
  const conversations = await Conversation.find({ participants: user._id })
    .populate("participants", "displayName photoURL isOnline")
    .sort({ lastMessageAt: -1 })
    .limit(100);
  if (conversations.length === 0) return [];

  const conversationIds = conversations.map((conversation) => conversation._id);
  const [unread, latestMessages] = await Promise.all([
    Message.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      {
        $match: {
          conversation: { $in: conversationIds },
          sender: { $ne: user._id },
          readAt: null,
        },
      },
      { $group: { _id: "$conversation", count: { $sum: 1 } } },
    ]),
    Message.aggregate<{ _id: mongoose.Types.ObjectId; message: Record<string, unknown> }>([
      { $match: { conversation: { $in: conversationIds } } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: "$conversation", message: { $first: "$$ROOT" } } },
    ]),
  ]);
  const unreadByConversation = new Map(unread.map((entry) => [entry._id.toString(), entry.count]));
  const messageByConversation = new Map(latestMessages.map((entry) => [entry._id.toString(), entry.message]));

  return conversations.map((conversation) => {
    const participants = conversation.participants as unknown as UserDocument[];
    const person = participants.find((participant) => !participant._id.equals(user._id));
    const lastMessage = messageByConversation.get(conversation._id.toString());
    return {
      id: conversation._id.toString(),
      person: person
        ? {
            id: person._id.toString(),
            displayName: person.displayName,
            photoURL: person.photoURL,
            isOnline: person.isOnline,
          }
        : null,
      lastMessage: lastMessage
        ? {
            text: lastMessage.text,
            senderId: String(lastMessage.sender),
            createdAt: lastMessage.createdAt,
          }
        : null,
      unreadCount: unreadByConversation.get(conversation._id.toString()) ?? 0,
      updatedAt: conversation.lastMessageAt,
    };
  }).filter((conversation) => conversation.person !== null);
}

async function findConversation(user: UserDocument, conversationId: string) {
  if (!mongoose.isValidObjectId(conversationId)) {
    throw new HttpError(400, "Invalid conversation identifier");
  }
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: user._id,
  });
  if (!conversation) throw new HttpError(404, "Conversation not found");
  return conversation;
}

export async function listMessages(user: UserDocument, conversationId: string, limit: number) {
  const conversation = await findConversation(user, conversationId);
  await Message.updateMany(
    { conversation: conversation._id, sender: { $ne: user._id }, readAt: null },
    { $set: { readAt: new Date() } }
  );
  const messages = await Message.find({ conversation: conversation._id })
    .populate("sender", "displayName photoURL")
    .sort({ createdAt: -1 })
    .limit(limit);
  return messages.reverse();
}

export async function sendMessage(user: UserDocument, conversationId: string, text: string) {
  const conversation = await findConversation(user, conversationId);
  const recipient = conversation.participants.find((participant) => !participant.equals(user._id));
  if (!recipient) throw new HttpError(409, "Conversation does not have a recipient");

  const message = await Message.create({
    conversation: conversation._id,
    sender: user._id,
    text,
  });
  conversation.lastMessageAt = message.createdAt;
  await conversation.save();
  await createNotification({
    recipient,
    actor: user._id,
    type: "message",
    text: "sent you a message",
    resourceId: conversation._id,
  });
  return message.populate("sender", "displayName photoURL");
}
