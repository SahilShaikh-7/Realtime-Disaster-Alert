# Disaster Alert System

This project is a real-time disaster alert system that visualizes natural events on a world map. It consists of a Node.js backend server and a React frontend client.

## Overview

*   **Backend**: The server, located in the `server/` directory, fetches data from various sources (NASA EONET, USGS) for natural events like earthquakes, wildfires, and storms. It uses WebSockets to push this data to connected clients in real-time and can send push notifications for significant events.
*   **Frontend**: The client, located in the `client/` directory, is a React application built with Vite. It uses Deck.gl and MapLibre GL to render a map and visualize the disaster data received from the server. Users can filter the types of events they want to see and subscribe to browser push notifications.

## Project Structure

```
.
├── client/         # React frontend application
│   ├── public/
│   ├── src/
│   └── package.json
├── server/         # Node.js backend server
│   ├── services/
│   ├── index.js
│   └── package.json
└── package.json    # Root package.json for npm workspaces
```

## Setup and Installation

This project uses npm workspaces. Ensure you have Node.js and npm installed.

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd disaster-alert-system
    ```

2.  **Install dependencies:**
    Run `npm install` from the root directory. This will install dependencies for both the `server` and `client` workspaces.
    ```bash
    npm install
    ```

## Running the Application

You will need to run the server and the client in separate terminals.

### 1. Running the Server

The server is responsible for fetching data and serving the client application.

```bash
cd server
npm start
```

The server will start on `http://localhost:8080`.

### 2. Running the Client

The client is a React application that displays the data.

```bash
cd client
npm run dev
```

The client development server will start, typically on `http://localhost:5173`. Open this URL in your browser to view the application.

## Usage

*   The map will automatically try to center on your current location.
*   Disaster events are displayed as colored circles on the map.
*   Use the "Alert Preferences" panel on the right to filter the types of disasters shown.
*   Click the "Subscribe to Notifications" button to receive push alerts for new, significant events (your browser will ask for permission).

## How It Works

### Data Polling

The server polls for new data from the EONET and USGS APIs every 60 seconds.

### Real-time Updates

The server uses WebSockets to broadcast the latest event data to all connected clients.

### Push Notifications

When a new, significant event is detected, the server sends a push notification to all subscribed users via the Web Push protocol. VAPID keys are used for this, and for a production environment, they should be stored securely as environment variables (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`).