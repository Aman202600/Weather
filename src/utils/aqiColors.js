export const getAQIDetails = (aqi) => {
    if (!aqi && aqi !== 0) return { label: 'Unknown', color: 'var(--muted)' };
    if (aqi <= 20) return { label: 'Good', color: 'var(--success)' };
    if (aqi <= 40) return { label: 'Fair', color: '#aeea00' };
    if (aqi <= 60) return { label: 'Moderate', color: 'var(--warn)' };
    if (aqi <= 80) return { label: 'Poor', color: 'var(--accent2)' };
    return { label: 'Very Poor', color: 'var(--danger)' };
};

export const getUVDetails = (uv) => {
    if (!uv && uv !== 0) return { label: 'Unknown', color: 'var(--muted)' };
    if (uv <= 2) return { label: 'Low', color: 'var(--success)' };
    if (uv <= 5) return { label: 'Moderate', color: 'var(--warn)' };
    if (uv <= 7) return { label: 'High', color: '#ff9800' };
    if (uv <= 10) return { label: 'Very High', color: 'var(--danger)' };
    return { label: 'Extreme', color: '#9c27b0' };
};
