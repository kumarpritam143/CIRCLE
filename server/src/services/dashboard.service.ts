import Connection from "../models/Connection.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Moment from "../models/Moment.js";
import Notification from "../models/Notification.js";
import Plan from "../models/Plan.js";
import User, { type UserDocument } from "../models/User.js";
import { serializePublicUser } from "./user.service.js";

export async function getDashboard(user: UserDocument) {
  const now = new Date();
  const [
    connections,
    profileLikes,
    upcomingPlans,
    conversations,
    moments,
    unreadNotifications,
    latestActivity,
    profile,
  ] = await Promise.all([
    Connection.countDocuments({
      status: "accepted",
      $or: [{ fromUser: user._id }, { toUser: user._id }],
    }),
    Connection.countDocuments({ toUser: user._id, status: "pending" }),
    Plan.find({ attendees: user._id, date: { $gte: now } })
      .populate("host", "displayName photoURL")
      .sort({ date: 1 })
      .limit(3),
    Conversation.find({ participants: user._id }).select("_id"),
    Moment.countDocuments({ author: user._id }),
    Notification.countDocuments({ recipient: user._id, readAt: null }),
    Notification.find({ recipient: user._id })
      .populate("actor", "displayName photoURL")
      .sort({ createdAt: -1 })
      .limit(5),
    User.find({
      _id: { $ne: user._id },
      "privacy.publicProfile": true,
      "privacy.discoverable": true,
    })
      .select("displayName photoURL bio city profession education interests languages lookingFor preferredMeetup availability privacy isOnline createdAt")
      .sort({ createdAt: -1 })
      .limit(3),
  ]);
  const unreadMessages = conversations.length
    ? await Message.countDocuments({
        conversation: { $in: conversations.map((conversation) => conversation._id) },
        sender: { $ne: user._id },
        readAt: null,
      })
    : 0;

  const profileFields = [
    user.displayName,
    user.bio,
    user.city,
    user.profession,
    user.education,
    user.interests.length ? "interests" : "",
    user.languages.length ? "languages" : "",
    user.photoURL,
  ];
  const profileCompletion = Math.round(
    (profileFields.filter(Boolean).length / profileFields.length) * 100
  );

  return {
    stats: {
      connections,
      profileLikes,
      upcomingPlans: await Plan.countDocuments({ attendees: user._id, date: { $gte: now } }),
      unreadMessages,
      moments,
      unreadNotifications,
    },
    profileCompletion,
    suggestedPeople: profile.map(serializePublicUser),
    upcomingPlans,
    recentActivity: latestActivity,
  };
}
