import { ref, update } from 'firebase/database';
import { ensureUser, fb } from '../firebase/client';
import { firebaseConfig, vapidKey } from '../firebase/config';

export type PushResult = { permission: NotificationPermission | 'unsupported'; background: boolean };

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;

/**
 * Asks for permission. Alerts always show on screen while the page is open.
 * With a VAPID key and the Cloud Function in /functions deployed, they also arrive in the background.
 */
export async function enableAlerts(token: string): Promise<PushResult> {
  if (!notificationsSupported()) return { permission: 'unsupported', background: false };
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return { permission, background: false };
  if (!vapidKey) return { permission, background: false };
  try {
    const { getMessaging, getToken, isSupported } = await import('firebase/messaging');
    if (!(await isSupported())) return { permission, background: false };
    const swConfig = new URLSearchParams({
      apiKey: firebaseConfig.apiKey || '',
      authDomain: firebaseConfig.authDomain || '',
      databaseURL: firebaseConfig.databaseURL || '',
      projectId: firebaseConfig.projectId || '',
      storageBucket: firebaseConfig.storageBucket || '',
      messagingSenderId: firebaseConfig.messagingSenderId || '',
      appId: firebaseConfig.appId || '',
    });
    const reg = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${swConfig.toString()}`);
    const fcm = await getToken(getMessaging(fb().app), { vapidKey, serviceWorkerRegistration: reg });
    if (!fcm) return { permission, background: false };
    const u = await ensureUser();
    await update(ref(fb().db, `viewers/${token}/${u.uid}`), { fcm });
    return { permission, background: true };
  } catch {
    return { permission, background: false };
  }
}

/** Shows a system notification for an alert that arrived while the page is open. */
export async function notifyLocal(title: string, body: string, tag: string) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) return void (await reg.showNotification(title, { body, tag, icon: '/icon.svg' }));
  } catch {
    /* fall through */
  }
  try {
    new Notification(title, { body, tag, icon: '/icon.svg' });
  } catch {
    /* some mobile browsers only allow the service-worker form */
  }
}
