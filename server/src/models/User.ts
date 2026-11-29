import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

const notificationPreferencesSchema = new Schema(
  {
    matches: { type: Boolean, default: true },
    messages: { type: Boolean, default: true },
    followers: { type: Boolean, default: true },
    plans: { type: Boolean, default: true },
    email: { type: Boolean, default: false },
  },
  { _id: false }
);

const privacySettingsSchema = new Schema(
  {
    showOnline: { type: Boolean, default: true },
    publicProfile: { type: Boolean, default: true },
    showLocation: { type: Boolean, default: true },
    discoverable: { type: Boolean, default: true },
  },
  { _id: false }
);

const securitySettingsSchema = new Schema(
  {
    twoFactorEnabled: { type: Boolean, default: false },
    loginNotifications: { type: Boolean, default: true },
  },
  { _id: false }
);

const appearanceSettingsSchema = new Schema(
  {
    language: { type: String, default: "English", trim: true },
    theme: { type: String, enum: ["dark", "light", "system"], default: "dark" },
  },
  { _id: false }
);

const userSchema = new Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, select: false },
    email: { type: String, default: "", trim: true, lowercase: true },
    displayName: { type: String, default: "", trim: true, maxlength: 100 },
    photoURL: { type: String, default: "", trim: true },
    bio: { type: String, default: "", trim: true, maxlength: 500 },
    city: { type: String, default: "", trim: true, maxlength: 100 },
    profession: { type: String, default: "", trim: true, maxlength: 100 },
    education: { type: String, default: "", trim: true, maxlength: 150 },
    interests: { type: [String], default: [] },
    languages: { type: [String], default: [] },
    lookingFor: { type: String, default: "", trim: true, maxlength: 200 },
    preferredMeetup: { type: String, default: "", trim: true, maxlength: 200 },
    availability: { type: String, default: "", trim: true, maxlength: 100 },
    isOnline: { type: Boolean, default: false },
    notificationPreferences: {
      type: notificationPreferencesSchema,
      default: () => ({}),
    },
    privacy: { type: privacySettingsSchema, default: () => ({}) },
    security: { type: securitySettingsSchema, default: () => ({}) },
    appearance: { type: appearanceSettingsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
export type User = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<User>;
