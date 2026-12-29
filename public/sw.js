// Service Worker untuk Portal Kelas HK A 2025 (PWA + Web Push Android & iPhone iOS 16.4+)
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {
    title: 'Portal Kelas HK A 2025',
    body: 'Ada pengingat jadwal perkuliahan atau presentasi kelompok Anda.',
    url: '/portal',
    tag: 'hka-2025-notif',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      const txt = event.data.text();
      if (txt) payload.body = txt;
    }
  }

  const options = {
    body: payload.body,
    icon: '/icons/pwa-192.png',
    badge: '/icons/pwa-192.png',
    tag: payload.tag || 'hka-2025-notif',
    renotify: true,
    vibrate: [120, 60, 120],
    data: {
      url: payload.url || '/portal',
    },
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/portal';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client) {
            return client.navigate(targetUrl);
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
