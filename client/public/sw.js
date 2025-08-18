self.addEventListener('push', event => {
    const data = event.data.json();
    console.log('Push notification received:', data);

    const title = data.title || 'Disaster Alert';
    const options = {
        body: data.body || 'A new event has occurred.',
        icon: 'vite.svg', // Optional: path to an icon
        badge: 'vite.svg' // Optional: path to a badge
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

self.addEventListener('notificationclick', event => {
    console.log('Notification clicked.');
    event.notification.close();
    // Optional: focus or open a client window
    // event.waitUntil(clients.openWindow('/'));
});
