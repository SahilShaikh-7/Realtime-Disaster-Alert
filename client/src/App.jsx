import React, { useState, useEffect, useMemo } from 'react';
import DeckGL from '@deck.gl/react';
import { ScatterplotLayer } from '@deck.gl/layers';
import { Map } from 'react-map-gl';
import maplibregl from 'maplibre-gl';
import PreferencesPanel from './components/PreferencesPanel';
import { subscribeToPush } from './utils/push';
import './App.css';

const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';

const INITIAL_VIEW_STATE = {
  longitude: 121,
  latitude: 14,
  zoom: 4,
  pitch: 30,
  bearing: 0
};

const DEFAULT_PREFERENCES = {
    Earthquake: true, Wildfire: true, 'Severe Storm': true,
    Volcano: true, Flood: true,
};

function App() {
  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE);
  const [wsStatus, setWsStatus] = useState('Disconnected');
  const [disasters, setDisasters] = useState([]);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);

  // Effect for Geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(position => {
        setViewState(vs => ({
          ...vs,
          longitude: position.coords.longitude,
          latitude: position.coords.latitude,
          zoom: 6 // Zoom in a bit closer to the user's location
        }));
      }, (error) => {
        console.warn("Could not get user location. Using default.", error.message);
      });
    }
  }, []);

  // Effect for WebSocket connection
  useEffect(() => {
    setWsStatus('Connecting...');
    const ws = new WebSocket('ws://localhost:8080');
    ws.onopen = () => setWsStatus('Connected');
    ws.onclose = () => setWsStatus('Disconnected');
    ws.onerror = () => setWsStatus('Error');
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (Array.isArray(data)) setDisasters(data);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };
    return () => ws.close();
  }, []);

  const handlePreferenceChange = (type, isChecked) => {
    setPreferences(prev => ({ ...prev, [type]: isChecked }));
  };

  const filteredDisasters = useMemo(() => {
    return disasters.filter(d =>
        Object.keys(preferences).some(prefKey =>
            preferences[prefKey] && d.type.toLowerCase().includes(prefKey.toLowerCase())
        )
    );
  }, [disasters, preferences]);

  const layers = [
    new ScatterplotLayer({
      id: 'disaster-scatterplot',
      data: filteredDisasters,
      getPosition: d => d.location,
      getFillColor: d => {
        const type = d.type.toLowerCase();
        if (type.includes('earthquake')) return [255, 0, 0, 150];
        if (type.includes('fire')) return [255, 165, 0, 150];
        if (type.includes('volcano')) return [255, 69, 0, 150];
        if (type.includes('storm')) return [0, 0, 255, 150];
        if (type.includes('flood')) return [0, 191, 255, 150];
        return [255, 255, 0, 150];
      },
      getRadius: d => (d.magnitude ? Math.pow(d.magnitude, 2) * 1000 : 50000),
      pickable: true,
    })
  ];

  return (
    <>
      <DeckGL
        viewState={viewState}
        onViewStateChange={e => setViewState(e.viewState)}
        controller={true}
        layers={layers}
      >
        <Map mapLib={maplibregl} mapStyle={MAP_STYLE} />
      </DeckGL>
      <div className="status-panel" style={{position: 'absolute', top: 10, left: 10, padding: '10px', background: 'rgba(0,0,0,0.7)', color: 'white', borderRadius: '5px', zIndex: 1}}>
        <div>WebSocket: {wsStatus}</div>
        <button onClick={subscribeToPush} style={{marginTop: '10px', width: '100%'}}>
            Subscribe to Notifications
        </button>
      </div>
      <PreferencesPanel
        preferences={preferences}
        onPreferenceChange={handlePreferenceChange}
      />
    </>
  );
}

export default App;
