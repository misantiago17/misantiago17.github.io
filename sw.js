// Service worker desativado. Versões antigas do site registravam um worker
// que guardava a página em cache. Este arquivo substitui aquele: ao ser
// atualizado no navegador de quem já visitou, apaga o cache e se desinstala.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
        await self.registration.unregister();
        const clients = await self.clients.matchAll({ type: 'window' });
        clients.forEach((c) => c.navigate(c.url));
    })());
});
