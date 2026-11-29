
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";

import { auth, googleProvider } from "../config/firebase";

export const loginWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);

  const token = await result.user.getIdToken();

  return {
    token,
    user: result.user,
  };
};

export const loginWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email.trim(), password);

export const registerWithEmail = async (
  displayName: string,
  email: string,
  password: string
) => {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(result.user, { displayName: displayName.trim() });
  await result.user.getIdToken(true);
  return result;
};

export const resetPassword = (email: string) =>
  sendPasswordResetEmail(auth, email.trim());

export const logout = async () => {
  await signOut(auth);
};
