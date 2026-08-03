import {
  type User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getFirebaseServices } from "../../services/firebase";
import type { AppUser } from "../../types/user";

interface AuthContextValue {
  isFirebaseConfigured: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  user: AppUser | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseUser(user: User): AppUser {
  return {
    id: user.uid,
    displayName: user.displayName ?? user.email?.split("@")[0] ?? "Learner",
    email: user.email ?? "",
    avatarUrl: user.photoURL ?? undefined,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth } = getFirebaseServices();
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(auth));

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      return;
    }

    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser ? mapFirebaseUser(firebaseUser) : null);
      setIsLoading(false);
    });
  }, [auth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isFirebaseConfigured: Boolean(auth),
      isLoading,
      user,
      signIn: async (email, password) => {
        if (!auth) {
          throw new Error("Firebase is not configured.");
        }
        await signInWithEmailAndPassword(auth, email, password);
      },
      signUp: async (email, password, displayName) => {
        if (!auth) {
          throw new Error("Firebase is not configured.");
        }
        const result = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) {
          await updateProfile(result.user, { displayName });
          setUser(mapFirebaseUser(result.user));
        }
      },
      signOutUser: async () => {
        if (!auth) {
          throw new Error("Firebase is not configured.");
        }
        await signOut(auth);
      },
    }),
    [auth, isLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
