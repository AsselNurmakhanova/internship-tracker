// Register event listener for the 'push' event.
self.addEventListener('push', function (event) {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch {
        data = { body: event.data?.text() || '' };
    }
    event.waitUntil(self.registration.showNotification(data.head || 'InternTrack update', {
        body: data.body || 'You have a new internship tracker update.',
    }));
});