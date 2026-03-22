import { useState, useRef, useCallback } from 'react';

export function useWeather(location) {
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const cacheRef = useRef({});
    const abortControllerRef = useRef(null);

    const fetchWeather = useCallback(async (date) => {
        if (!location) return;

        const cacheKey = `${location.latitude},${location.longitude}_${date}`;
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
            const today = new Date().toISOString().split('T')[0];
            const isHistorical = date < today;

            const weatherUrl = isHistorical
                ? `https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=${date}&end_date=${date}&hourly=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant,sunrise,sunset&timezone=auto`
                : `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,uv_index&hourly=temperature_2m,relative_humidity_2m,precipitation,visibility,wind_speed_10m,uv_index,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto&forecast_days=1`;

            const aqUrl = isHistorical
                ? `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&start_date=${date}&end_date=${date}&hourly=pm10,pm2_5&timezone=auto`
                : `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,european_aqi,us_aqi&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,european_aqi&timezone=auto`;

            const [weatherRes, aqRes] = await Promise.all([
                fetch(weatherUrl, { signal: abortControllerRef.current.signal }),
                fetch(aqUrl, { signal: abortControllerRef.current.signal })
            ]);

            if (!weatherRes.ok || !aqRes.ok) throw new Error("Failed to fetch data");

            const weatherData = await weatherRes.json();
            const aqData = await aqRes.json();

            const combined = { timeFetched: Date.now(), weather: weatherData, aq: aqData, isHistorical };
            cacheRef.current[cacheKey] = combined;
            setData(combined);
        } catch (err) {
            if (err.name !== 'AbortError') setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [location]);

    return { data, isLoading, error, fetchWeather };
}
