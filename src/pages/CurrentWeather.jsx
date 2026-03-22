import React, { useState, useEffect } from 'react';
import { useWeather } from '../hooks/useWeather';
import { getTodayISO } from '../utils/dateHelpers';
import { formatTime, formatDecimals } from '../utils/formatters';
import DateSelector from '../components/DateSelector';
import StatCard from '../components/StatCard';
import AQIBadge from '../components/AQIBadge';
import UVBadge from '../components/UVBadge';
import SkeletonCard from '../components/SkeletonCard';
import SkeletonChart from '../components/SkeletonChart';

import TempChart from '../charts/TempChart';
import HumidityChart from '../charts/HumidityChart';
import PrecipChart from '../charts/PrecipChart';
import VisibilityChart from '../charts/VisibilityChart';
import WindChart from '../charts/WindChart';
import PMChart from '../charts/PMChart';

const CurrentWeather = ({ location }) => {
    const [selectedDate, setSelectedDate] = useState(getTodayISO());
    const { data, isLoading, error, fetchWeather } = useWeather(location);

    useEffect(() => {
        if (location) {
            fetchWeather(selectedDate);
        }
    }, [location, selectedDate, fetchWeather]);

    if (error) {
        return <div className="card"><h2 style={{color: 'var(--danger)'}}>DATA FETCH ERROR</h2><p>{error}</p></div>;
    }

    const { weather, aq, isHistorical } = data || {};
    
    const currentTemp = weather?.current?.temperature_2m ?? weather?.hourly?.temperature_2m?.[12];
    const maxTemp = weather?.daily?.temperature_2m_max?.[0];
    const minTemp = weather?.daily?.temperature_2m_min?.[0];
    const precipSum = weather?.daily?.precipitation_sum?.[0] ?? weather?.current?.precipitation;
    const humidity = weather?.current?.relative_humidity_2m ?? weather?.hourly?.relative_humidity_2m?.[12];
    const uvIndex = weather?.current?.uv_index ?? weather?.daily?.uv_index_max?.[0];
    const sunrise = formatTime(weather?.daily?.sunrise?.[0]);
    const sunset = formatTime(weather?.daily?.sunset?.[0]);
    const maxWind = weather?.daily?.wind_speed_10m_max?.[0];
    const precipProb = weather?.daily?.precipitation_probability_max?.[0];

    const aqi = aq?.current?.european_aqi;
    const pm10 = aq?.current?.pm10 ?? aq?.hourly?.pm10?.[12];
    const pm25 = aq?.current?.pm2_5 ?? aq?.hourly?.pm2_5?.[12];
    const co = aq?.current?.carbon_monoxide;
    const no2 = aq?.current?.nitrogen_dioxide;
    const so2 = aq?.current?.sulphur_dioxide;

    return (
        <div className="page-section">
            <DateSelector date={selectedDate} setDate={setSelectedDate} />
            
            <div className="stats-grid">
                {isLoading || !data ? Array.from({length: 10}).map((_, i) => <SkeletonCard key={i} />) : (
                    <>
                        <StatCard title="Current Temp" value={formatDecimals(currentTemp)} unit="°C" icon="🌡️" />
                        <StatCard title="Min Temp" value={formatDecimals(minTemp)} unit="°C" />
                        <StatCard title="Max Temp" value={formatDecimals(maxTemp)} unit="°C" />
                        
                        <StatCard title="Precipitation" value={formatDecimals(precipSum)} unit="mm" icon="💧" />
                        <StatCard title="Humidity" value={humidity ?? '--'} unit="%" />
                        <StatCard title="UV Index" value={formatDecimals(uvIndex)} icon="☀️">
                            {uvIndex !== undefined && <div style={{marginTop: '0.5rem'}}><UVBadge uv={uvIndex} /></div>}
                        </StatCard>
                        
                        <StatCard title="Sunrise" value={sunrise} icon="🌅" />
                        <StatCard title="Sunset" value={sunset} icon="🌇" />
                        
                        <StatCard title="Max Wind Speed" value={formatDecimals(maxWind)} unit="km/h" icon="💨" />
                        <StatCard title="Precip Probability Max" value={precipProb ?? '--'} unit="%" />
                    </>
                )}
            </div>

            {(!isLoading && aq) && (
                <div className="card" style={{ marginBottom: '2rem', backgroundColor: 'rgba(255, 107, 53, 0.05)', borderColor: 'var(--accent2)' }}>
                    <h2 className="card-title" style={{ color: 'var(--accent2)', marginBottom: '1rem', fontSize: '1.5rem' }}>AIR QUALITY INDICATORS</h2>
                    <div className="stats-grid" style={{ marginBottom: 0 }}>
                        <StatCard title="AQI (European)" value={aqi ?? '--'} className="aqi-card">
                            {aqi !== undefined && <div style={{marginTop: '0.5rem'}}><AQIBadge aqi={aqi} /></div>}
                        </StatCard>
                        <StatCard title="PM10" value={formatDecimals(pm10)} unit="μg/m³" />
                        <StatCard title="PM2.5" value={formatDecimals(pm25)} unit="μg/m³" />
                        <StatCard title="Carbon Monoxide" value={formatDecimals(co)} unit="μg/m³" />
                        <StatCard title="Nitrogen Dioxide" value={formatDecimals(no2)} unit="μg/m³" />
                        <StatCard title="Sulphur Dioxide" value={formatDecimals(so2)} unit="μg/m³" />
                        <StatCard title="CO2">
                            <div className="card-value" style={{fontSize: '1.2rem'}}>N/A
                                <span className="tooltip-icon" title="CO₂ not available via Open-Meteo API">ⓘ</span>
                            </div>
                        </StatCard>
                    </div>
                </div>
            )}

            <h2 style={{ marginBottom: '1.5rem', marginTop: '2rem', color: 'var(--accent)' }}>HOURLY FORECAST</h2>
            <div className="charts-grid">
                {isLoading || !data ? Array.from({length: 6}).map((_, i) => <SkeletonChart key={i} />) : (
                    <>
                        <TempChart data={weather?.hourly} />
                        <HumidityChart data={weather?.hourly} />
                        <PrecipChart data={weather?.hourly} />
                        {!isHistorical && <VisibilityChart data={weather?.hourly} />}
                        <WindChart data={weather?.hourly} />
                        <PMChart data={aq?.hourly} />
                    </>
                )}
            </div>
        </div>
    );
};
export default CurrentWeather;
