/**
 * Service worker só para as notificações push do barbeiro. Não faz cache
 * de nada — o site continua sempre buscando a versão mais nova.
 */

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", event => {
  let payload = { title: "Bart do Corte", body: "Você tem uma atualização na agenda.", url: "/barbeiro" };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      // Sem payload legível, fica no texto genérico acima.
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: "/bart-logo-512.png",
      badge: "/bart-logo-512.png",
      data: { url: payload.url },
    }),
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = event.notification.data?.url ?? "/barbeiro";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clients => {
      const existing = clients.find(client => "focus" in client);
      if (existing) {
        existing.navigate(url);
        return existing.focus();
      }
      return self.clients.openWindow(url);
    }),
  );
});
