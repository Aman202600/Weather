import React from 'react';
import { getUVDetails } from '../utils/aqiColors';

const UVBadge = ({ uv }) => {
    const { label, color } = getUVDetails(uv);
    return (
        <span className="badge" style={{ backgroundColor: color }}>
            {label}
        </span>
    );
};
export default UVBadge;
