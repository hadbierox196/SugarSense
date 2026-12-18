import { firebaseConfig } from '@/lib/firebase/config';

// Serves /firebase-messaging-sw.js so the service worker gets its config from env vars.
export function GET() {
  const js = firebaseConfig.apiKey
    ? `/* Receives background alerts for family members. Registered by src/lib/care/push.ts */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp(${JSON.stringify(firebaseConfig)});

const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  const d = payload.data || {};
  self.registration.showNotification(d.title || 'Sugar Sense', {
    body: d.body || '',
    tag: d.tag,
    icon: '/icon.svg',
    data: { url: d.url || '/' },
  });
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.openWindow(url));
});
`
    : '';
  return new Response(js, { headers: { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-cache' } });
}
