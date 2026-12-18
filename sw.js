// Service worker de l'app de la coral.
// Només serveix per rebre els avisos al mòbil (notificacions push) i obrir
// l'app quan es toquen. No guarda cap pàgina a la memòria cau.

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('push', (event) => {
  let dades = {}
  try {
    dades = event.data ? event.data.json() : {}
  } catch {
    dades = { body: event.data ? event.data.text() : '' }
  }

  const titol = dades.title || 'Coral de la Vall d’Aro'
  event.waitUntil(
    self.registration.showNotification(titol, {
      body: dades.body || '',
      icon: '/icones/icona-192.png',
      badge: '/icones/icona-192.png',
      tag: dades.tag || undefined,
      renotify: Boolean(dades.tag),
      data: { url: dades.url || '/' },
      lang: 'ca',
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const desti = new URL(event.notification.data?.url || '/', self.location.origin).href

  event.waitUntil(
    (async () => {
      const finestres = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const finestra of finestres) {
        if (new URL(finestra.url).origin === self.location.origin) {
          await finestra.focus()
          if ('navigate' in finestra) {
            try {
              await finestra.navigate(desti)
            } catch {
              finestra.postMessage({ tipus: 'obrir', url: desti })
            }
          }
          return
        }
      }
      await self.clients.openWindow(desti)
    })(),
  )
})
