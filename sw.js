// Shows notifications for saved searches and reminders, and makes the site installable.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
self.addEventListener('push', (e) => e.waitUntil((async () => {
  const sub = await self.registration.pushManager.getSubscription();
  const items = sub ? await (await fetch('/api/push/pending?endpoint=' + encodeURIComponent(sub.endpoint))).json() : [];
  for (const n of items.length ? items : [{ title: 'Unvanim.az', url: '/az/' }]) await self.registration.showNotification(n.title, { icon: '/icon-192.png', data: n.url, tag: /\/admin$/.test(n.url) ? 'admin' : undefined }); // a newer admin notice replaces the older one
})()));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow(e.notification.data || '/az/')); });
