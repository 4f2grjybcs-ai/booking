/* Service worker du planning : reçoit les notifications et ouvre le planning au bon jour. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = { title: 'Planning', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(data.title || 'Planning des vols', {
    body: data.body || '',
    tag: data.tag || undefined,
    renotify: !!data.tag,
    icon: data.icon || undefined,
    data: { url: data.url || '/' }
  }));
});

// Adresse d'enregistrement envoyée par le planning : permet de se réabonner seul si le navigateur change l'abonnement
function meta() { return caches.open('fvr-meta'); }
self.addEventListener('message', function (e) {
  if (!e.data || e.data.type !== 'fvr-push-url') return;
  e.waitUntil(meta().then(function (c) { return c.put('/fvr-push-meta', new Response(JSON.stringify({ url: e.data.url, key: e.data.key }))); }));
});
function b64ToBytes(b64) {
  var s = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4));
  var out = new Uint8Array(s.length);
  for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
self.addEventListener('pushsubscriptionchange', function (e) {
  e.waitUntil(meta().then(function (c) { return c.match('/fvr-push-meta'); }).then(function (r) { return r ? r.json() : null; }).then(function (m) {
    if (!m) return;
    var key = (e.oldSubscription && e.oldSubscription.options && e.oldSubscription.options.applicationServerKey) || b64ToBytes(m.key);
    return (e.newSubscription ? Promise.resolve(e.newSubscription) : self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }))
      .then(function (sub) {
        return fetch(m.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub.toJSON()) });
      });
  }).catch(function () {}));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf('fvr_planning=') !== -1 && 'focus' in list[i]) {
        return list[i].navigate(url).then(function (c) { return (c || list[i]).focus(); });
      }
    }
    return self.clients.openWindow(url);
  }));
});
