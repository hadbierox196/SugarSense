/**
 * Firebase web configuration is public client configuration, not a private secret.
 * Supply values through NEXT_PUBLIC_FIREBASE_* environment variables.
 * Restrict the Firebase API key to the required APIs and your production domains
 * in Google Cloud Console, and enforce access with database.rules.json.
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

/** Web Push certificate key (Firebase console → Project settings → Cloud Messaging). Optional. */
export const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || '';
