import mongoose from "mongoose";
import Connection from "../models/Connection.js";
import User, { type UserDocument } from "../models/User.js";
import { HttpError } from "../utils/errors.js";
import { getOrCreateConversation } from "./conversation.service.js";
import { createNotification } from "./notification.service.js";
import { serializePublicUser } from "./user.service.js";

function otherUser(connection: {
  fromUser: UserDocument;
  toUser: UserDocument;
}, currentUserId: UserDocument["_id"]) {
  const person = connection.fromUser._id.equals(currentUserId)
    ? connection.toUser
    : connection.fromUser;
  return serializePublicUser(person);
}

export async function likeUser(currentUser: UserDocument, targetId: string) {
  if (!mongoose.isValidObjectId(targetId)) {
    throw new HttpError(400, "Invalid profile identifier");
  }
  if (currentUser._id.toString() === targetId) {
    throw new HttpError(400, "You cannot connect with yourself");
  }

  const target = await User.findOne({
    _id: targetId,
    "privacy.publicProfile": true,
    "privacy.discoverable": true,
  });
  if (!target) throw new HttpError(404, "Profile not found");

  const incoming = await Connection.findOne({
    fromUser: target._id,
    toUser: currentUser._id,
  });
  if (incoming) {
    const wasPending = incoming.status === "pending";
    if (incoming.status !== "accepted") {
      incoming.status = "accepted";
      await incoming.save();
    }
    await Connection.deleteOne({
      fromUser: currentUser._id,
      toUser: target._id,
      _id: { $ne: incoming._id },
    });
    await getOrCreateConversation(currentUser._id, target._id);
    if (wasPending) {
      await createNotification({
        recipient: target._id,
        actor: currentUser._id,
        type: "follow",
        text: "accepted your connection request",
        resourceId: incoming._id,
      });
    }
    return { status: "accepted" as const, connectionId: incoming._id.toString() };
  }

  const outgoing = await Connection.findOne({
    fromUser: currentUser._id,
    toUser: target._id,
  });
  if (outgoing) {
    if (outgoing.status === "accepted") {
      await getOrCreateConversation(currentUser._id, target._id);
    }
    return {
      status: outgoing.status,
      connectionId: outgoing._id.toString(),
    };
  }

  const connection = await Connection.create({
    fromUser: currentUser._id,
    toUser: target._id,
    status: "pending",
  });
  await createNotification({
    recipient: target._id,
    actor: currentUser._id,
    type: "like",
    text: "liked your profile",
    resourceId: connection._id,
  });
  return { status: "pending" as const, connectionId: connection._id.toString() };
}

export async function listConnections(currentUser: UserDocument) {
  const connections = await Connection.find({
    status: "accepted",
    $or: [{ fromUser: currentUser._id }, { toUser: currentUser._id }],
  })
    .populate<{ fromUser: UserDocument; toUser: UserDocument }>("fromUser", "displayName photoURL bio city profession education interests languages lookingFor preferredMeetup availability isOnline privacy createdAt")
    .populate<{ fromUser: UserDocument; toUser: UserDocument }>("toUser", "displayName photoURL bio city profession education interests languages lookingFor preferredMeetup availability isOnline privacy createdAt")
    .sort({ updatedAt: -1 });

  return connections.map((connection) => ({
    id: connection._id.toString(),
    matchedAt: connection.updatedAt,
    person: otherUser(connection, currentUser._id),
  }));
}

export async function listIncomingLikes(currentUser: UserDocument) {
  const connections = await Connection.find({ toUser: currentUser._id, status: "pending" })
    .populate<{ fromUser: UserDocument }>("fromUser", "displayName photoURL bio city profession education interests languages lookingFor preferredMeetup availability isOnline privacy createdAt")
    .sort({ createdAt: -1 });

  return connections.map((connection) => ({
    id: connection._id.toString(),
    createdAt: connection.createdAt,
    person: serializePublicUser(connection.fromUser),
  }));
}

export async function respondToLike(
  currentUser: UserDocument,
  connectionId: string,
  action: "accept" | "decline"
) {
  if (!mongoose.isValidObjectId(connectionId)) {
    throw new HttpError(400, "Invalid connection identifier");
  }
  const connection = await Connection.findOne({
    _id: connectionId,
    toUser: currentUser._id,
    status: "pending",
  });
  if (!connection) throw new HttpError(404, "Connection request not found");

  if (action === "decline") {
    await connection.deleteOne();
    return { id: connectionId, status: "declined" as const };
  }

  connection.status = "accepted";
  await connection.save();
  await Connection.deleteOne({
    fromUser: currentUser._id,
    toUser: connection.fromUser,
    _id: { $ne: connection._id },
  });
  await getOrCreateConversation(currentUser._id, connection.fromUser);
  await createNotification({
    recipient: connection.fromUser,
    actor: currentUser._id,
    type: "follow",
    text: "accepted your connection request",
    resourceId: connection._id,
  });
  return { id: connection._id.toString(), status: "accepted" as const };
}

export async function removeConnection(currentUser: UserDocument, otherId: string) {
  if (!mongoose.isValidObjectId(otherId)) {
    throw new HttpError(400, "Invalid profile identifier");
  }
  const result = await Connection.deleteOne({
    $or: [
      { fromUser: currentUser._id, toUser: otherId },
      { fromUser: otherId, toUser: currentUser._id },
    ],
  });
  if (result.deletedCount === 0) throw new HttpError(404, "Connection not found");
}
