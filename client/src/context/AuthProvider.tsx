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
import { getMyProfile, verifySession, type ApiUser } from "../services/api";
import { loginWithGoogle, logout } from "../services/auth";
import { AuthContext, type AuthStatus } from "./authContext";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<ApiUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sessionRequestId = useRef(0);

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
          setUser(null);
          setError(null);
          setStatus("signedOut");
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
    () => ({ status, user, error, signIn, signOut, retry, refreshProfile }),
    [status, user, error, signIn, signOut, retry, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

