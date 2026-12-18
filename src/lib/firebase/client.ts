import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously, type Auth, type User } from 'firebase/auth';
import { getDatabase, type Database } from 'firebase/database';
import { firebaseConfig, missingFirebaseEnv } from './config';

type Fb = { app: FirebaseApp; auth: Auth; db: Database };
let cached: Fb | null = null;
let userPromise: Promise<User> | null = null;

/** Lazily creates the Firebase app (browser only). */
export function fb(): Fb {
  if (!cached) {
    const missing = missingFirebaseEnv();
    if (missing.length) {
      throw new Error(`Firebase is not configured. Missing: ${missing.join(', ')}. Add them in your host's environment settings and redeploy (they are read at build time).`);
    }
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    cached = { app, auth: getAuth(app), db: getDatabase(app) };
  }
  return cached;
}

/**
 * Everyone (patient or family member) is signed in anonymously. The uid identifies the browser,
 * so a patient keeps ownership of their links and a family member can acknowledge alerts.
 * Enable "Anonymous" under Firebase console → Authentication → Sign-in method.
 */
export function ensureUser(): Promise<User> {
  if (!userPromise) {
    userPromise = new Promise<User>((resolve, reject) => {
      const { auth } = fb(); // inside the promise, so a missing config rejects instead of throwing
      const off = onAuthStateChanged(auth, (u) => {
        if (u) {
          off();
          resolve(u);
        } else {
          signInAnonymously(auth).catch((e) => {
            off();
            userPromise = null;
            reject(e);
          });
        }
      });
    });
  }
  return userPromise;
}

/** Page-view analytics only. No health data is ever sent to Analytics. */
export async function startAnalytics() {
  if (typeof window === 'undefined') return;
  try {
    const { getAnalytics, isSupported } = await import('firebase/analytics');
    if (await isSupported()) getAnalytics(fb().app);
  } catch {
    /* analytics is optional */
  }
}
