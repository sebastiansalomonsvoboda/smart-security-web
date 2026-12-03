'use strict';

self.addEventListener('push', event => {
  let payload;
  try { payload=event.data?.json(); } catch { return; }
  if (!payload || typeof payload.tag !== 'string' || !/^[a-f0-9]{64}$/.test(payload.tag)) return;
  event.waitUntil(self.registration.showNotification(payload.test === true ? 'SMART ALERT · TEST' : 'SMART ALERT', {
    tag:payload.tag, icon:'./icons/ALPINE_EYE_AppIcon_192.png',
    body: ({
      de:'Neue Meldung zum überwachten Reiseziel.',
      en:'New update for a monitored destination.',
      fr:'Nouvelle information pour une destination surveillée.',
      it:'Nuovo aggiornamento per una destinazione monitorata.'
    })[self.navigator.language.split('-')[0]] || 'New update for a monitored destination.'
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL('./#smartalert',self.registration.scope);
  event.waitUntil((async () => {
    for (const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})) {
      const url=new URL(client.url);
      if (url.origin === target.origin && url.pathname === target.pathname) {
        await client.navigate(target.href);
        return client.focus();
      }
    }
    return self.clients.openWindow(target.href);
  })());
});
