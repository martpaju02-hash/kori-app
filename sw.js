importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyC5UTZd2sCzA_JKdZcviOlgdCwZJTQAfu0",
  authDomain: "kori-push.firebaseapp.com",
  projectId: "kori-push",
  storageBucket: "kori-push.firebasestorage.app",
  messagingSenderId: "298453478684",
  appId: "1:298453478684:web:04d538cbc994596e64ded9"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || 'Kori 🛒';
  const body = payload.notification?.body || payload.data?.body || 'Poenimekirja lisati uus toode!';
  self.registration.showNotification(title, {
    body,
    vibrate: [120, 60, 120],
    tag: 'kori-update',
    renotify: true
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});