import type { DecodedIdToken } from "firebase-admin/auth";
import User from "../models/User.js";

export async function syncFirebaseUser(firebaseUser: DecodedIdToken) {
  const user = await User.findOneAndUpdate(
    { firebaseUid: firebaseUser.uid },
    {
      $set: {
        email: firebaseUser.email ?? "",
        photoURL: firebaseUser.picture ?? "",
      },
      $setOnInsert: {
        firebaseUid: firebaseUser.uid,
        displayName: firebaseUser.name ?? "",
      },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  return user;
}
