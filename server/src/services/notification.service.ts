import mongoose from "mongoose";
import Notification from "../models/Notification.js";
import User, { type UserDocument } from "../models/User.js";
import { HttpError } from "../utils/errors.js";

type NotificationInput = {
  recipient: UserDocument["_id"];
  actor?: UserDocument["_id"] | null;
  type: "like" | "message" | "follow" | "plan" | "moment" | "comment";
  text: string;
  resourceId?: mongoose.Types.ObjectId | null;
};

export async function createNotification(input: NotificationInput) {
  if (input.actor && input.actor.equals(input.recipient)) return null;
  const recipient = await User.findById(input.recipient).select("notificationPreferences");
  if (!recipient) throw new HttpError(404, "Notification recipient not found");
  const preferenceByType = {
    like: "matches",
    follow: "followers",
    message: "messages",
    plan: "plans",
    moment: "followers",
    comment: "followers",
  } as const;
  if (!recipient.notificationPreferences[preferenceByType[input.type]]) return null;
  return Notification.create(input);
}

export async function listNotifications(user: UserDocument, unreadOnly: boolean, limit: number) {
  let query = Notification.find({ recipient: user._id });
  if (unreadOnly) query = query.where("readAt").equals(null);
  return query
    .populate("actor", "displayName photoURL")
    .sort({ createdAt: -1 })
    .limit(limit);
}

export async function markNotificationRead(user: UserDocument, notificationId: string) {
  if (!mongoose.isValidObjectId(notificationId)) {
    throw new HttpError(400, "Invalid notification identifier");
  }
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: user._id },
    { $set: { readAt: new Date() } },
    { new: true }
  );
  if (!notification) throw new HttpError(404, "Notification not found");
  return notification;
}

export async function markAllNotificationsRead(user: UserDocument) {
  const result = await Notification.updateMany(
    { recipient: user._id, readAt: null },
    { $set: { readAt: new Date() } }
  );
  return { updatedCount: result.modifiedCount };
}
