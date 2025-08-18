const express = require('express');
const http = require('http');
const path = require('path');
const WebSocket = require('ws');
const webpush = require('web-push');
const { getAllNaturalEvents } = require('./services/naturalEventService');

const port = process.env.PORT || 8080;

const app = express();
app.use(express.json());

// VAPID keys setup
const vapidKeys = {
    publicKey: 'BMc7x0HvGeNsI9siIyWEwSmbyPWK9uwSQVkUy9LnQeD-zPhyd1NxS0BbXnpaZFxRYsbnBW_7gxsduH6MyDXf7oo',
    privateKey: 'jreBgN6ijfyYfYfe2Q3Pha2D8vhcatPDdqMto6wGLXs'
};
webpush.setVapidDetails('mailto:support@example.com', vapidKeys.publicKey, vapidKeys.privateKey);

let subscriptions = [];
let notifiedEventIds = new Set();

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// --- API Routes ---
app.post('/api/subscribe', (req, res) => {
    const subscription = req.body;
    subscriptions.push(subscription);
    res.status(201).json({ status: 'success' });
});

// --- Static File Serving ---
// Serve the static files from the React app build directory
app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));

// Handles any requests that don't match the ones above
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
});


// --- WebSocket Logic ---
function broadcast(data) { /* ... */ }
wss.on('connection', (ws) => { /* ... */ });

// --- Push Notification Logic ---
function sendPushNotifications(event) { /* ... */ }

// --- Data Polling ---
const pollInterval = 60000;
setInterval(async () => {
    console.log('Fetching latest natural events...');
    const events = await getAllNaturalEvents();
    broadcast(events);
    events.forEach(event => {
        const isSignificant = event.magnitude ? event.magnitude > 4.5 : true;
        if (!notifiedEventIds.has(event.id) && isSignificant) {
            sendPushNotifications(event);
            notifiedEventIds.add(event.id);
        }
    });
}, pollInterval);

// Initial fetch
getAllNaturalEvents().then(events => {
    events.forEach(event => notifiedEventIds.add(event.id));
});

// Re-implementing broadcast and push functions here for clarity
function broadcast(data) {
    const jsonData = JSON.stringify(data);
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(jsonData);
        }
    });
}

function sendPushNotifications(event) {
    const payload = JSON.stringify({
        title: `New Disaster Alert: ${event.type}`,
        body: event.title,
    });
    subscriptions.forEach(sub => {
        webpush.sendNotification(sub, payload).catch(error => console.error('Error sending push:', error.statusCode));
    });
}

wss.on('connection', (ws) => {
  console.log('A new client connected!');
  ws.send(JSON.stringify({ type: 'welcome', message: 'Welcome, new client!' }));
});


server.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
