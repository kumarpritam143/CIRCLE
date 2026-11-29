import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../config/firebase";
import { getMyProfile, updateMyProfile, verifySession, type ApiUser } from "../services/api";
import {
  loginWithEmail,
  loginWithGoogle,
  logout,
  registerWithEmail,
  resetPassword,
} from "../services/auth";
import { AuthContext, type AuthStatus } from "./authContext";

function getErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error && typeof error.code === "string") {
    const messages: Record<string, string> = {
      "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
      "auth/invalid-credential": "The email or password is incorrect.",
      "auth/invalid-email": "Enter a valid email address.",
      "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
      "auth/user-disabled": "This account has been disabled. Contact support for help.",
      "auth/weak-password": "Choose a stronger password with at least 6 characters.",
      "auth/network-request-failed": "Network error. Check your connection and try again.",
      "auth/popup-closed-by-user": "The Google sign-in window was closed before completing.",
    };
    const message = messages[error.code];
    if (message) return message;
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<ApiUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sessionRequestId = useRef(0);
  const registrationInProgress = useRef(false);
  const skipRegistrationAuthEvent = useRef<string | null>(null);

  const syncSession = useCallback(async () => {
    const firebaseUid = auth.currentUser?.uid;
    if (!firebaseUid) return;
    const requestId = ++sessionRequestId.current;
    setStatus("loading");
    setError(null);
    try {
      const profile = await verifySession();
      if (requestId !== sessionRequestId.current || auth.currentUser?.uid !== firebaseUid) return;
      setUser(profile);
      setStatus("ready");
    } catch (syncError) {
      if (requestId !== sessionRequestId.current || auth.currentUser?.uid !== firebaseUid) return;
      setUser(null);
      setError(getErrorMessage(syncError));
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        if (!active) return;
        if (!firebaseUser) {
          sessionRequestId.current += 1;
          skipRegistrationAuthEvent.current = null;
          setUser(null);
          setError(null);
          setStatus("signedOut");
          return;
        }

        if (registrationInProgress.current) {
          skipRegistrationAuthEvent.current = firebaseUser.uid;
          return;
        }
        if (skipRegistrationAuthEvent.current === firebaseUser.uid) {
          skipRegistrationAuthEvent.current = null;
          return;
        }

        void syncSession();
      },
      (authError) => {
        if (!active) return;
        sessionRequestId.current += 1;
        setUser(null);
        setError(getErrorMessage(authError));
        setStatus("error");
      }
    );

    return () => {
      active = false;
      sessionRequestId.current += 1;
      unsubscribe();
    };
  }, [syncSession]);

  const signIn = useCallback(async () => {
    setError(null);
    setStatus("loading");
    try {
      await loginWithGoogle();
    } catch (signInError) {
      setError(getErrorMessage(signInError));
      setStatus(auth.currentUser ? "error" : "signedOut");
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setError(null);
    setStatus("loading");
    try {
      await loginWithEmail(email, password);
    } catch (signInError) {
      setError(getErrorMessage(signInError));
      setStatus(auth.currentUser ? "error" : "signedOut");
    }
  }, []);

  const createAccountWithEmail = useCallback(async (
    displayName: string,
    email: string,
    password: string
  ) => {
    setError(null);
    setStatus("loading");
    registrationInProgress.current = true;
    try {
      const credential = await registerWithEmail(displayName, email, password);
      skipRegistrationAuthEvent.current = credential.user.uid;
      await verifySession();
      const profile = await updateMyProfile({
        displayName: credential.user.displayName || displayName.trim(),
      });
      setUser(profile);
      setStatus("ready");
    } catch (registrationError) {
      setError(getErrorMessage(registrationError));
      setStatus(auth.currentUser ? "error" : "signedOut");
    } finally {
      registrationInProgress.current = false;
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    setError(null);
    try {
      await resetPassword(email);
      return true;
    } catch (resetError) {
      setError(getErrorMessage(resetError));
      return false;
    }
  }, []);

  const signOut = useCallback(async () => {
    await logout();
    sessionRequestId.current += 1;
    setUser(null);
    setError(null);
    setStatus("signedOut");
  }, []);

  const retry = useCallback(async () => {
    if (auth.currentUser) {
      await syncSession();
    } else {
      await signIn();
    }
  }, [signIn, syncSession]);

  const refreshProfile = useCallback(async () => {
    const profile = await getMyProfile();
    setUser(profile);
  }, []);

  const value = useMemo(
    () => ({
      status,
      user,
      error,
      signIn,
      signInWithEmail,
      registerWithEmail: createAccountWithEmail,
      sendPasswordReset,
      signOut,
      retry,
      refreshProfile,
    }),
    [status, user, error, signIn, signInWithEmail, createAccountWithEmail, sendPasswordReset, signOut, retry, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

