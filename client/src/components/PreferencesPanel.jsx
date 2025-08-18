import React from 'react';
import './PreferencesPanel.css';

const EVENT_TYPES = [
    'Earthquake',
    'Wildfire',
    'Severe Storm',
    'Volcano',
    'Flood'
];

function PreferencesPanel({ preferences, onPreferenceChange }) {
    const handleCheckboxChange = (event) => {
        const { name, checked } = event.target;
        onPreferenceChange(name, checked);
    };

    return (
        <div className="preferences-panel">
            <h4>Alert Preferences</h4>
            <div className="preferences-list">
                {EVENT_TYPES.map(type => (
                    <div key={type} className="preference-item">
                        <input
                            type="checkbox"
                            id={type}
                            name={type}
                            checked={preferences[type] || false}
                            onChange={handleCheckboxChange}
                        />
                        <label htmlFor={type}>{type}</label>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default PreferencesPanel;
