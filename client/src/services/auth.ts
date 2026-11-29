
import {
  signInWithPopup,
  signOut,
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

export const logout = async () => {
  await signOut(auth);
};
