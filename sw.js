// Répond depuis le cache (marche hors ligne), puis le rafraîchit en fond : une mise à jour s'affiche au lancement suivant.
const open = () => caches.open('flip7');

// 'reload' : sinon l'installation d'une mise à jour peut reprendre l'ancienne page dans le cache du navigateur.
addEventListener('install', e => e.waitUntil(open().then(cache =>
  cache.addAll(['./', 'lilita.woff2', 'icon.png', ...Array.from({ length: 16 }, (_, i) => `carte-${i}.webp`), 'malus.webp?2', 'bonus.webp', 'numeros-foil.webp?2', 'malus-foil.webp', 'bonus-foil.webp'].map(url => new Request(url, { cache: 'reload' }))))));

addEventListener('fetch', e => e.respondWith((async () => {
  const cache = await open();
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const cached = await cache.match(key);
  // 'no-cache' : GitHub laisse le navigateur garder une page 10 minutes, une mise à jour serait servie en retard.
  const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await cache.put(key, res.clone());
    return res;
  });
  if (!cached) return fresh;
  e.waitUntil(fresh.catch(() => {}));
  return cached;
})()));
