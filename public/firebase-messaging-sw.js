/* Firebase background messaging service worker.
 * Loads browser-safe Firebase settings from the same-origin API route.
 */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

fetch('/api/firebase-config')
  .then((response) => {
    if (!response.ok) throw new Error('Firebase config unavailable');
    return response.json();
  })
  .then((config) => {
    firebase.initializeApp(config);
    const messaging = firebase.messaging();

    messaging.onBackgroundMessage((payload) => {
      const data = payload.data || {};
      self.registration.showNotification(data.title || 'Glucose360', {
        body: data.body || '',
        tag: data.tag,
        icon: '/icon.svg',
        data: { url: data.url || '/' },
      });
    });
  })
  .catch((error) => console.error('Background messaging initialization failed:', error));

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(self.clients.openWindow(url));
});
