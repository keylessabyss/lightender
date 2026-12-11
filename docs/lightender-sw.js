/* Retire Lightender's old site-root worker after moving the game into
   embedded-game/. The embedded game's own worker continues to manage its
   installation. Existing caches and UE4 SaveGame storage are not deleted. */
self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    await self.registration.unregister();
    const root = new URL("./", self.location.href);
    const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clients) {
      const current = new URL(client.url);
      // Only migrate the old landing page; don't disrupt other open pages.
      if (current.origin !== root.origin || (current.pathname !== root.pathname && current.pathname !== root.pathname + "index.html")) continue;
      const target = new URL("pack-external/index.html", root);
      target.search = current.search;
      target.hash = current.hash;
      try { await client.navigate(target.href); } catch { /* The user can reopen the page. */ }
    }
  })());
});
