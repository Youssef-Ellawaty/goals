"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { auth, db, googleProvider, isFirebaseConfigured, ownerEmail } from "@/lib/firebase";
import { createSeedGoals, DIFFICULTY_XP } from "@/lib/seed-goals";
import type { CategoryId, Difficulty, Goal, Quarter, SyncStatus, UserMeta } from "@/lib/types";

const LOCAL_GOALS_KEY = "lawaty_2027_goals_v1";
const LOCAL_META_KEY = "lawaty_2027_meta_v1";

function loadLocalGoals(): Goal[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_GOALS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Goal[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  const seeded = createSeedGoals();
  try {
    localStorage.setItem(LOCAL_GOALS_KEY, JSON.stringify(seeded));
  } catch {
    // ignore storage quota
  }
  return seeded;
}

function saveLocalGoals(goals: Goal[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_GOALS_KEY, JSON.stringify(goals));
  } catch {
    // ignore
  }
}

function loadLocalMeta(): UserMeta {
  if (typeof window === "undefined") return { soundEnabled: true };
  try {
    const raw = localStorage.getItem(LOCAL_META_KEY);
    if (raw) {
      return { soundEnabled: true, ...(JSON.parse(raw) as Partial<UserMeta>) };
    }
  } catch {
    // ignore
  }
  return { soundEnabled: true };
}

function saveLocalMeta(meta: UserMeta) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_META_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

export function useGoalsSync() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [useLocalPreview, setUseLocalPreview] = useState<boolean>(!isFirebaseConfigured);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [meta, setMeta] = useState<UserMeta>({ soundEnabled: true });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isFirebaseConfigured ? "syncing" : "local"
  );
  const isOnline = useSyncExternalStore(
    (cb) => {
      window.addEventListener("online", cb);
      window.addEventListener("offline", cb);
      return () => {
        window.removeEventListener("online", cb);
        window.removeEventListener("offline", cb);
      };
    },
    () => (typeof navigator !== "undefined" ? navigator.onLine : true),
    () => true
  );
  const [goalsLoaded, setGoalsLoaded] = useState<boolean>(false);

  const seedingRef = useRef(false);

  const isUnauthorizedOwner = Boolean(
    user &&
      ownerEmail &&
      user.email?.toLowerCase() !== ownerEmail.toLowerCase()
  );

  // Auth listener when Firebase is configured
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      const id = window.setTimeout(() => {
        setAuthLoading(false);
        setGoals(loadLocalGoals());
        setMeta(loadLocalMeta());
        setSyncStatus("local");
        setGoalsLoaded(true);
      }, 0);
      return () => window.clearTimeout(id);
    }

    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      if (nextUser) {
        setUseLocalPreview(false);
      }
    });

    return () => unsub();
  }, []);

  // Local preview mode when user skips sign-in or Firebase is not configured
  useEffect(() => {
    if (!useLocalPreview) return;
    const id = window.setTimeout(() => {
      setGoals(loadLocalGoals());
      setMeta(loadLocalMeta());
      setSyncStatus("local");
      setGoalsLoaded(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, [useLocalPreview]);

  // Firestore real-time subscription
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user || isUnauthorizedOwner) {
      return;
    }

    const firestoreDb = db;
    const uid = user.uid;

    const goalsCol = collection(firestoreDb, "users", uid, "goals");
    const goalsQuery = query(goalsCol, orderBy("order", "asc"));
    const metaRef = doc(firestoreDb, "users", uid, "meta", "profile");

    const unsubGoals = onSnapshot(
      goalsQuery,
      { includeMetadataChanges: true },
      async (snapshot) => {
        if (snapshot.empty && !seedingRef.current) {
          seedingRef.current = true;
          try {
            const metaSnap = await getDoc(metaRef);
            const alreadySeeded = metaSnap.exists() && Boolean(metaSnap.data()?.seeded);
            if (!alreadySeeded) {
              const seed = createSeedGoals();
              const batch = writeBatch(firestoreDb);
              for (const g of seed) {
                batch.set(doc(firestoreDb, "users", uid, "goals", g.id), g);
              }
              batch.set(
                metaRef,
                {
                  seeded: true,
                  soundEnabled: true,
                  updatedAt: new Date().toISOString(),
                },
                { merge: true }
              );
              await batch.commit();
            }
          } catch {
            // Will retry on next snapshot if offline
          } finally {
            seedingRef.current = false;
          }
        }

        const list: Goal[] = snapshot.docs.map((d) => d.data() as Goal);
        list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setGoals(list);
        setGoalsLoaded(true);

        if (!isOnline) {
          setSyncStatus("offline");
        } else if (snapshot.metadata.hasPendingWrites || snapshot.metadata.fromCache) {
          setSyncStatus(snapshot.metadata.hasPendingWrites ? "syncing" : "synced");
        } else {
          setSyncStatus("synced");
        }
      },
      () => {
        setSyncStatus(isOnline ? "offline" : "offline");
        setGoalsLoaded(true);
      }
    );

    const unsubMeta = onSnapshot(metaRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data() as Partial<UserMeta>;
        setMeta({ soundEnabled: data.soundEnabled ?? true, seeded: data.seeded });
      }
    });

    return () => {
      unsubGoals();
      unsubMeta();
    };
  }, [user, isUnauthorizedOwner, isOnline]);

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) return;
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : "حصل خطأ أثناء تسجيل الدخول";
      setAuthError(message);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    if (!auth) return;
    await firebaseSignOut(auth);
    setGoals([]);
    setGoalsLoaded(false);
  }, []);

  const persistGoal = useCallback(
    async (goal: Goal) => {
      if (isFirebaseConfigured && db && user && !isUnauthorizedOwner && !useLocalPreview) {
        setSyncStatus(isOnline ? "syncing" : "offline");
        await setDoc(doc(db, "users", user.uid, "goals", goal.id), goal, { merge: true });
      }
    },
    [user, isUnauthorizedOwner, useLocalPreview, isOnline]
  );

  const updateGoal = useCallback(
    async (goalId: string, patch: Partial<Goal>) => {
      let updatedGoal: Goal | null = null;
      setGoals((prev) => {
        const next = prev.map((g) => {
          if (g.id !== goalId) return g;
          updatedGoal = { ...g, ...patch };
          return updatedGoal;
        });
        if (!isFirebaseConfigured || useLocalPreview) {
          saveLocalGoals(next);
        }
        return next;
      });
      if (updatedGoal) {
        await persistGoal(updatedGoal);
      }
    },
    [persistGoal, useLocalPreview]
  );

  const addGoal = useCallback(
    async (input: {
      title: string;
      category: CategoryId;
      difficulty: Difficulty;
      quarter: Quarter;
      whyNote?: string;
    }) => {
      const newGoal: Goal = {
        id: `goal-${Date.now()}`,
        title: input.title.trim(),
        category: input.category,
        difficulty: input.difficulty,
        xp: DIFFICULTY_XP[input.difficulty],
        quarter: input.quarter,
        completed: false,
        completedAt: null,
        isActiveQuest: false,
        whyNote: input.whyNote?.trim() || "",
        memoryNote: "",
        proofPhoto: null,
        subSteps: [],
        createdAt: new Date().toISOString(),
        order: goals.length + 1,
      };

      setGoals((prev) => {
        const next = [...prev, newGoal];
        if (!isFirebaseConfigured || useLocalPreview) {
          saveLocalGoals(next);
        }
        return next;
      });

      await persistGoal(newGoal);
      return newGoal;
    },
    [goals.length, persistGoal, useLocalPreview]
  );

  const deleteGoal = useCallback(
    async (goalId: string) => {
      setGoals((prev) => {
        const next = prev.filter((g) => g.id !== goalId);
        if (!isFirebaseConfigured || useLocalPreview) {
          saveLocalGoals(next);
        }
        return next;
      });

      if (isFirebaseConfigured && db && user && !isUnauthorizedOwner && !useLocalPreview) {
        setSyncStatus(isOnline ? "syncing" : "offline");
        await deleteDoc(doc(db, "users", user.uid, "goals", goalId));
      }
    },
    [user, isUnauthorizedOwner, useLocalPreview, isOnline]
  );

  const toggleSound = useCallback(async () => {
    const nextSound = !meta.soundEnabled;
    const nextMeta = { ...meta, soundEnabled: nextSound, updatedAt: new Date().toISOString() };
    setMeta(nextMeta);
    if (!isFirebaseConfigured || useLocalPreview) {
      saveLocalMeta(nextMeta);
    } else if (db && user && !isUnauthorizedOwner) {
      await setDoc(doc(db, "users", user.uid, "meta", "profile"), nextMeta, { merge: true });
    }
  }, [meta, useLocalPreview, user, isUnauthorizedOwner]);

  const importGoals = useCallback(
    async (imported: Goal[]) => {
      if (!Array.isArray(imported) || imported.length === 0) {
        throw new Error("ملف النسخة الاحتياطية فاضي أو غير صالح");
      }
      setGoals(imported);
      if (!isFirebaseConfigured || useLocalPreview) {
        saveLocalGoals(imported);
        return;
      }
      if (db && user && !isUnauthorizedOwner) {
        const batch = writeBatch(db);
        for (const g of imported) {
          batch.set(doc(db, "users", user.uid, "goals", g.id), g);
        }
        await batch.commit();
      }
    },
    [useLocalPreview, user, isUnauthorizedOwner]
  );

  return {
    user,
    authLoading,
    authError,
    isUnauthorizedOwner,
    isFirebaseConfigured,
    useLocalPreview,
    setUseLocalPreview,
    goals,
    goalsLoaded,
    meta,
    syncStatus: !isOnline && isFirebaseConfigured && !useLocalPreview ? "offline" : syncStatus,
    signInWithGoogle,
    signOutUser,
    updateGoal,
    addGoal,
    deleteGoal,
    toggleSound,
    importGoals,
  };
}
