const axios = require('axios');

const EONET_API_URL = 'https://eonet.gsfc.nasa.gov/api/v2.1/events?status=open&days=30';
const USGS_API_URL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson';

// Fetches natural events from NASA's EONET API
async function fetchEonetEvents() {
    try {
        const response = await axios.get(EONET_API_URL);
        const { events } = response.data;
        return events.map(event => ({
            id: event.id,
            type: event.categories[0].title,
            title: event.title,
            location: event.geometries[0].coordinates,
            date: event.geometries[0].date,
            source: 'EONET'
        }));
    } catch (error) {
        console.error('Error fetching EONET events:', error.message);
        return [];
    }
}

// Fetches earthquake data from USGS API
async function fetchUsgsEarthquakes() {
    try {
        const response = await axios.get(USGS_API_URL);
        const { features } = response.data;
        return features.map(quake => ({
            id: quake.id,
            type: 'Earthquake',
            title: quake.properties.title,
            location: quake.geometry.coordinates.slice(0, 2), // Take [lon, lat]
            magnitude: quake.properties.mag,
            date: new Date(quake.properties.time).toISOString(),
            source: 'USGS'
        }));
    } catch (error) {
        console.error('Error fetching USGS earthquakes:', error.message);
        return [];
    }
}

// Generates mock data for event types not covered by the APIs
function generateMockAlerts() {
    const mockAlerts = [];
    // Simple chance to create a mock flood alert
    if (Math.random() < 0.1) {
        mockAlerts.push({
            id: `mock_flood_${Date.now()}`,
            type: 'Flood',
            title: 'Mock Flood Alert - Major River',
            location: [121.0, 14.5], // Mock location
            date: new Date().toISOString(),
            source: 'Mock'
        });
    }
    return mockAlerts;
}

// Main function to get all events
async function getAllNaturalEvents() {
    const eonetEvents = await fetchEonetEvents();
    const usgsEarthquakes = await fetchUsgsEarthquakes();
    const mockAlerts = generateMockAlerts();

    // We can filter out earthquakes from EONET to avoid duplicates with USGS
    const filteredEonetEvents = eonetEvents.filter(event => event.type.toLowerCase() !== 'earthquakes');

    return [...filteredEonetEvents, ...usgsEarthquakes, ...mockAlerts];
}

module.exports = {
    getAllNaturalEvents
};
