/**
 * Converts a VAPID public key from a URL-safe base64 string to a Uint8Array.
 * This is necessary for the Push API.
 * @param {string} base64String - The base64 string to convert.
 * @returns {Uint8Array} The converted Uint8Array.
 */
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

const PUBLIC_VAPID_KEY = 'BMc7x0HvGeNsI9siIyWEwSmbyPWK9uwSQVkUy9LnQeD-zPhyd1NxS0BbXnpaZFxRYsbnBW_7gxsduH6MyDXf7oo';

/**
 * Subscribes the user to push notifications.
 * It checks for browser support, registers a service worker, requests permission,
 * and sends the subscription to the server.
 * @async
 * @returns {Promise<void>} A promise that resolves when the subscription process is complete.
 */
export async function subscribeToPush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.error('Push messaging is not supported');
        alert('Sorry, your browser does not support push notifications.');
        return;
    }

    try {
        const swRegistration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', swRegistration);

        const permission = await window.Notification.requestPermission();
        if (permission !== 'granted') {
            console.warn('Notification permission not granted.');
            return;
        }

        const subscription = await swRegistration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY),
        });
        console.log('Push subscription successful:', subscription);

        await fetch('/api/subscribe', {
            method: 'POST',
            body: JSON.stringify(subscription),
            headers: {
                'Content-Type': 'application/json',
            },
        });
        console.log('Subscription sent to server.');
        alert('You have been subscribed to push notifications!');

    } catch (error) {
        console.error('Failed to subscribe to push notifications:', error);
        alert('Sorry, something went wrong during the subscription process.');
    }
}
