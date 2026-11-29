import mongoose from "mongoose";
import Connection from "../models/Connection.js";
import UserModel, { type User, type UserDocument } from "../models/User.js";
import { HttpError } from "../utils/errors.js";

const publicFields =
  "displayName photoURL bio city profession education interests languages lookingFor preferredMeetup availability isOnline privacy createdAt";

export function serializePublicUser(user: UserDocument) {
  return {
    id: user._id.toString(),
    displayName: user.displayName,
    photoURL: user.photoURL,
    bio: user.bio,
    city: user.privacy.showLocation ? user.city : "",
    profession: user.profession,
    education: user.education,
    interests: user.interests,
    languages: user.languages,
    lookingFor: user.lookingFor,
    preferredMeetup: user.preferredMeetup,
    availability: user.availability,
    isOnline: user.privacy.showOnline && user.isOnline,
    createdAt: user.createdAt,
  };
}

export async function getProfile(user: UserDocument) {
  return user;
}

type ProfileChanges = {
  displayName?: string | undefined;
  bio?: string | undefined;
  city?: string | undefined;
  profession?: string | undefined;
  education?: string | undefined;
  interests?: string[] | undefined;
  languages?: string[] | undefined;
  lookingFor?: string | undefined;
  preferredMeetup?: string | undefined;
  availability?: string | undefined;
};

export async function updateProfile(user: UserDocument, changes: ProfileChanges) {
  return UserModel.findByIdAndUpdate(user._id, { $set: changes }, {
    new: true,
    runValidators: true,
  });
}

export async function discoverUsers(
  currentUser: UserDocument,
  filters: { search?: string | undefined; interest?: string | undefined; onlineOnly?: boolean; limit: number }
) {
  const relatedConnections = await Connection.find({
    $or: [{ fromUser: currentUser._id }, { toUser: currentUser._id }],
  }).select("fromUser toUser");
  const excludedIds = [
    currentUser._id,
    ...relatedConnections.map((connection) =>
      connection.fromUser.equals(currentUser._id)
        ? connection.toUser
        : connection.fromUser
    ),
  ];

  let query = UserModel.find()
    .where("_id").nin(excludedIds)
    .where("privacy.publicProfile").equals(true)
    .where("privacy.discoverable").equals(true);
  if (filters.interest) query = query.where("interests").equals(filters.interest);
  if (filters.onlineOnly) query = query.where("isOnline").equals(true);
  if (filters.search) {
    const safeSearch = filters.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(safeSearch, "i");
    query = query.or([
      { displayName: searchRegex },
      { city: searchRegex },
      { profession: searchRegex },
      { interests: searchRegex },
      { bio: searchRegex },
    ]);
  }

  const users = await query.select(publicFields).limit(filters.limit).sort({ createdAt: -1 });
  return users.map((user) => serializePublicUser(user));
}

export async function getPublicProfile(userId: string) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new HttpError(400, "Invalid profile identifier");
  }

  const user = await UserModel.findById(userId).select(publicFields);
  if (!user || !user.privacy.publicProfile) {
    throw new HttpError(404, "Profile not found");
  }
  return serializePublicUser(user);
}
