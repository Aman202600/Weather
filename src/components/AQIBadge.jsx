import React from 'react';
import { getAQIDetails } from '../utils/aqiColors';

const AQIBadge = ({ aqi }) => {
    const { label, color } = getAQIDetails(aqi);
    return (
        <span className="badge" style={{ backgroundColor: color }}>
            {label}
        </span>
    );
};
export default AQIBadge;
