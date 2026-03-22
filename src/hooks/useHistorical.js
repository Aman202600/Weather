import { useState, useRef, useCallback } from 'react';

export function useHistorical(location) {
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const cacheRef = useRef({});
    const abortControllerRef = useRef(null);

    const fetchHistorical = useCallback(async (startDate, endDate) => {
        if (!location || !startDate || !endDate) return;

        const cacheKey = `${location.latitude},${location.longitude}_${startDate}_${endDate}`;
        if (cacheRef.current[cacheKey]) {
            setData(cacheRef.current[cacheKey]);
            return;
        }

        setIsLoading(true);
        setError(null);

        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        const { latitude, longitude } = location;

        try {
            const weatherUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant,sunrise,sunset&timezone=auto`;
            const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&start_date=${startDate}&end_date=${endDate}&hourly=pm10,pm2_5&timezone=auto`;

            const [weatherRes, aqRes] = await Promise.all([
                fetch(weatherUrl, { signal: abortControllerRef.current.signal }),
                fetch(aqUrl, { signal: abortControllerRef.current.signal })
            ]);

            if (!weatherRes.ok || !aqRes.ok) throw new Error("Failed to fetch historical data");

            const weatherData = await weatherRes.json();
            const aqData = await aqRes.json();

            const combined = { timeFetched: Date.now(), weather: weatherData, aq: aqData };
            cacheRef.current[cacheKey] = combined;
            setData(combined);
        } catch (err) {
            if (err.name !== 'AbortError') setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [location]);

    return { data, isLoading, error, fetchHistorical };
}
