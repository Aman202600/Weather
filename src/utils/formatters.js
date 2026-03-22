export const formatTime = (isoString) => {
    if (!isoString) return '--:--';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const formatDecimals = (val, decimals = 1) => {
    if (val === null || val === undefined) return '--';
    return Number(val).toFixed(decimals);
};

export const convertVisibilityToKm = (meters) => {
    if (meters === null || meters === undefined) return '--';
    return formatDecimals(meters / 1000, 1);
};

export const getCompassDirection = (degrees) => {
    if (degrees === null || degrees === undefined) return '--';
    const val = Math.floor((degrees / 22.5) + 0.5);
    const arr = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return arr[(val % 16)];
};
