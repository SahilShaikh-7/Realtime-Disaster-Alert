import React from 'react';
import './PreferencesPanel.css';

const EVENT_TYPES = [
    'Earthquake',
    'Wildfire',
    'Severe Storm',
    'Volcano',
    'Flood'
];

/**
 * A component that renders a panel for users to set their alert preferences.
 * @param {object} props - The component's props.
 * @param {object} props.preferences - An object where keys are event types and values are booleans indicating if the user is subscribed.
 * @param {function} props.onPreferenceChange - A callback function to handle changes in preferences.
 * @returns {React.Component} The rendered preferences panel.
 */
function PreferencesPanel({ preferences, onPreferenceChange }) {
    /**
     * Handles the change event for a checkbox.
     * @param {React.ChangeEvent<HTMLInputElement>} event - The checkbox change event.
     */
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
