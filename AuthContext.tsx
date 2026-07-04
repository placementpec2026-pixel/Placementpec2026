import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  User,
  signInAnonymously
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { UserProfile, UserRole } from "../types";

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  simpleLogin: (id: string, email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (fbUser) {
          const userDoc = await getDoc(doc(db, "users", fbUser.uid));
          if (userDoc.exists()) {
            setUser(userDoc.data() as UserProfile);
          } else {
            // Determine role based on email or other criteria
            let role: UserRole = "STUDENT";
            if (fbUser.email?.endsWith("@panimalar.edu.in") && !fbUser.email.match(/\d/)) {
              role = "FACULTY";
            }
            // Admin check
            if (fbUser.email && (fbUser.email === "mageshwaranss24@gmail.com" || fbUser.email.startsWith("admin@"))) {
              role = "ADMIN";
            }

            const newUser: UserProfile = {
              uid: fbUser.uid,
              email: fbUser.email || "",
              displayName: fbUser.displayName || "New User",
              role: role,
              photoURL: fbUser.photoURL || "",
              stats: {
                codingScore: 0,
                aptitudeScore: 0,
                attendance: 85,
                githubActivity: 0,
                placementProbability: 0,
                problemsSolved: 0,
                streak: 0
              }
            };
            await setDoc(doc(db, "users", fbUser.uid), newUser);
            setUser(newUser);
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Auth state handling error:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Google Login Error:", error);
    }
  };

  const simpleLogin = async (id: string, email: string) => {
    const handleLocalError = (error: unknown, op: string, path: string) => {
      const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        operation: op,
        path,
        auth: {
          uid: auth.currentUser?.uid,
          isAnon: auth.currentUser?.isAnonymous
        }
      };
      console.error(`Firestore [${op}] Error:`, JSON.stringify(errInfo));
      throw new Error(errInfo.error);
    };

    try {
      // Determine Role based on ID format
      let role: UserRole = "STUDENT";
      if (id.startsWith("@faculty")) role = "FACULTY";
      else if (id.startsWith("@admin")) role = "ADMIN";

      let uid = `id_${id.replace(/[^a-zA-Z0-9]/g, "_")}`; // Safe UID fallback

      // Try to establish a Firebase session for security rules
      try {
        const cred = await signInAnonymously(auth);
        uid = cred.user.uid;
      } catch (authErr: any) {
        console.warn("Firebase Anonymous Auth restricted. Using ID-based UID as fallback.", authErr);
      }

      let userDoc;
      try {
        userDoc = await getDoc(doc(db, "users", uid));
      } catch (err) {
        handleLocalError(err, "get", `users/${uid}`);
      }
      
      let profile: UserProfile;
      if (userDoc?.exists()) {
        profile = userDoc.data() as UserProfile;
        // Optionally update email if it changed
        if (profile.email !== email) {
          profile.email = email;
          try {
            await setDoc(doc(db, "users", uid), { 
              email, 
              updatedAt: serverTimestamp() 
            }, { merge: true });
          } catch (err) {
            handleLocalError(err, "update", `users/${uid}`);
          }
        }
      } else {
        profile = {
          uid,
          email,
          displayName: id.replace(/^@admin|^@faculty/, ""),
          role,
          rollNo: id,
          stats: {
            codingScore: 0,
            aptitudeScore: 0,
            attendance: 90,
            githubActivity: 0,
            placementProbability: 0,
            problemsSolved: 0,
            streak: 0
          },
          createdAt: serverTimestamp() as any
        };
        try {
          await setDoc(doc(db, "users", uid), profile);
        } catch (err) {
          handleLocalError(err, "create", `users/${uid}`);
        }
      }
      
      setUser(profile);
    } catch (err) {
      console.error("Simple login failed:", err);
      throw err;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, simpleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
