importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

// Aktiveerib uue Service Workeri kohe ilma waiting olekuta
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

firebase.initializeApp({
  apiKey: "AIzaSyC5UTZd2sCzA_JKdZcviOlgdCwZJTQAfu0",
  authDomain: "kori-push.firebaseapp.com",
  projectId: "kori-push",
  storageBucket: "kori-push.firebasestorage.app",
  messagingSenderId: "298453478684",
  appId: "1:298453478684:web:04d538cbc994596e64ded9"
});

// Otsene push kuulaja (töötab nii Chrome'i test-nupu kui FCM serveriga)
self.addEventListener('push', (event) => {
  let title = 'Kori 🛒';
  let body = 'Poenimekirja lisati uus toode!';

  if (event.data) {
    try {
      const payload = event.data.json();
      title = payload.notification?.title || payload.data?.title || title;
      body = payload.notification?.body || payload.data?.body || body;
    } catch (e) {
      // Kui tuli tavaline tekst (nt Chrome'i Test push nupp)
      body = event.data.text() || body;
    }
  }

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      vibrate: [120, 60, 120],
      tag: 'kori-update',
      renotify: true
    })
  );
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
