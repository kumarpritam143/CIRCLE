import User, { type UserDocument } from "../models/User.js";

type MaybePartial<T> = { [Key in keyof T]?: T[Key] | undefined };
type SettingsChanges = {
  notificationPreferences?: MaybePartial<NonNullable<UserDocument["notificationPreferences"]>> | undefined;
  privacy?: MaybePartial<NonNullable<UserDocument["privacy"]>> | undefined;
  security?: MaybePartial<NonNullable<UserDocument["security"]>> | undefined;
  appearance?: MaybePartial<NonNullable<UserDocument["appearance"]>> | undefined;
};

export async function getSettings(user: UserDocument) {
  return {
    notificationPreferences: user.notificationPreferences,
    privacy: user.privacy,
    security: user.security,
    appearance: user.appearance,
  };
}

export async function updateSettings(user: UserDocument, changes: SettingsChanges) {
  const updates: Record<string, unknown> = {};
  for (const [section, values] of Object.entries(changes)) {
    if (!values) continue;
    for (const [key, value] of Object.entries(values)) {
      updates[`${section}.${key}`] = value;
    }
  }
  return User.findByIdAndUpdate(
    user._id,
    { $set: updates },
    { new: true, runValidators: true }
  ).select("notificationPreferences privacy security appearance");
}
