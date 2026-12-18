/**
 * Firebase browser configuration.
 * Firebase web API keys are public identifiers, not server-side secrets.
 * NEXT_PUBLIC_* values are inlined at BUILD time, so they must exist when `next build` runs
 * (on Vercel: Project Settings -> Environment Variables, then redeploy).
 *
 * This file must never throw: a missing value is reported by fb() with a readable message instead,
 * so the rest of the app keeps working.
 */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
};

/** Names of the required variables that are empty (the ones sharing needs). */
export function missingFirebaseEnv(): string[] {
  const need: [string, string][] = [
    ['NEXT_PUBLIC_FIREBASE_API_KEY', firebaseConfig.apiKey],
    ['NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN', firebaseConfig.authDomain],
    ['NEXT_PUBLIC_FIREBASE_DATABASE_URL', firebaseConfig.databaseURL],
    ['NEXT_PUBLIC_FIREBASE_PROJECT_ID', firebaseConfig.projectId],
    ['NEXT_PUBLIC_FIREBASE_APP_ID', firebaseConfig.appId],
  ];
  return need.filter(([, v]) => !v).map(([k]) => k);
}

export const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || '';
