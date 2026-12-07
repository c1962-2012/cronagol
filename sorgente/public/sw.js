// Cronagol: service worker minimo.
// Serve per installare l'app e per gestire il clic sulle notifiche gol.
// Non salva in cache i dati: i risultati arrivano sempre freschi dalla rete.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const fixtureId = e.notification.data && e.notification.data.fixtureId;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const win = all[0];
    if (win) {
      await win.focus();
      if (fixtureId) win.postMessage({ type: 'open-fixture', fixtureId });
    } else {
      await self.clients.openWindow(self.registration.scope);
    }
  })());
});
