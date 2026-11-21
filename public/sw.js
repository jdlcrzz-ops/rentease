// Minimal service worker. It lets phones install RentEase like an app.
// It does NOT store (cache) any pages or data, so people always see their
// current bills and payments, and nothing private is kept on the device.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
// Chrome needs a fetch handler to offer "Install". Not calling respondWith
// means the browser handles every request normally.
self.addEventListener("fetch", () => {});
