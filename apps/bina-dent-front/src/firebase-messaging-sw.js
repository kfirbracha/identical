/* eslint-disable no-undef */
// Basic Firebase Messaging SW to display notifications when app is in background

self.addEventListener('push', (event) => {
  if (!event.data) return;
  const data = event.data.json();
  const title = data.notification?.title || data.title || 'Notification';
  const body = data.notification?.body || data.body || '';
  const icon = data.notification?.icon || '/assets/icons/icon-192x192.png';
  const payloadData = data.data || {};

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon,
      data: payloadData,
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const url = data.orderId ? `/dashboard/ticket/${data.orderId}` : '/';
  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ('focus' in client) return client.focus();
        }
        if (clients.openWindow) return clients.openWindow(url);
      })
  );
});
