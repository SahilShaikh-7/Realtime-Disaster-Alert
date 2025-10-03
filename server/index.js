const express = require('express');
const http = require('http');
const path = require('path');
const WebSocket = require('ws');
const webpush = require('web-push');
const { getAllNaturalEvents } = require('./services/naturalEventService');

const port = process.env.PORT || 8080;

const app = express();
app.use(express.json());

// VAPID keys should be stored in environment variables for security
const vapidKeys = {
    publicKey: process.env.VAPID_PUBLIC_KEY || 'BMc7x0HvGeNsI9siIyWEwSmbyPWK9uwSQVkUy9LnQeD-zPhyd1NxS0BbXnpaZFxRYsbnBW_7gxsduH6MyDXf7oo',
    privateKey: process.env.VAPID_PRIVATE_KEY || 'jreBgN6ijfyYfYfe2Q3Pha2D8vhcatPDdqMto6wGLXs'
};
webpush.setVapidDetails('mailto:support@example.com', vapidKeys.publicKey, vapidKeys.privateKey);

let subscriptions = [];
let notifiedEventIds = new Set();

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

/**
 * @route POST /api/subscribe
 * @description Subscribes a user for push notifications.
 * @param {object} req.body - The subscription object from the client.
 * @returns {object} 201 - A success status message.
 */
app.post('/api/subscribe', (req, res) => {
    const subscription = req.body;
    subscriptions.push(subscription);
    res.status(201).json({ status: 'success' });
});

// --- Static File Serving ---
app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));

/**
 * @route GET *
 * @description Serves the main index.html for all other GET requests.
 * This is essential for single-page applications (SPAs).
 * @param {object} req - The request object.
 * @param {object} res - The response object.
 */
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
});


/**
 * Broadcasts data to all connected WebSocket clients.
 * @param {object} data - The data to be sent to clients.
 */
function broadcast(data) {
    const jsonData = JSON.stringify(data);
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(jsonData);
        }
    });
}

/**
 * Sends push notifications to all subscribed users.
 * @param {object} event - The event data to be sent in the notification.
 */
function sendPushNotifications(event) {
    const payload = JSON.stringify({
        title: `New Disaster Alert: ${event.type}`,
        body: event.title,
    });
    subscriptions.forEach(sub => {
        webpush.sendNotification(sub, payload).catch(error => console.error('Error sending push:', error.statusCode));
    });
}

/**
 * Polls for natural events data at a regular interval.
 * Fetches events, broadcasts them to clients, and sends push notifications for new significant events.
 */
const pollInterval = 60000; // 60 seconds
setInterval(async () => {
    console.log('Fetching latest natural events...');
    try {
        const events = await getAllNaturalEvents();
        broadcast(events);
        events.forEach(event => {
            const isSignificant = event.magnitude ? event.magnitude > 4.5 : true;
            if (!notifiedEventIds.has(event.id) && isSignificant) {
                sendPushNotifications(event);
                notifiedEventIds.add(event.id);
            }
        });
    } catch (error) {
        console.error('Error during polling:', error);
    }
}, pollInterval);

// Initial data fetch to populate notifiedEventIds
getAllNaturalEvents().then(events => {
    events.forEach(event => notifiedEventIds.add(event.id));
}).catch(error => console.error('Error on initial fetch:', error));

/**
 * Handles new WebSocket connections.
 * Sends a welcome message and sets up a handler for when the client disconnects.
 * @param {WebSocket} ws - The WebSocket instance for the client.
 */
wss.on('connection', (ws) => {
  console.log('A new client connected!');
  ws.send(JSON.stringify({ type: 'welcome', message: 'Welcome, new client!' }));

  ws.on('close', () => {
    console.log('Client has disconnected.');
  });
});

/**
 * Starts the HTTP server and listens for connections on the specified port.
 * @param {number} port - The port number to listen on.
 * @param {function} callback - A function to execute once the server is listening.
 */
server.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
