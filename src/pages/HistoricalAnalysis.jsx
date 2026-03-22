import React, { useState } from 'react';
import { useHistorical } from '../hooks/useHistorical';
import { getDefaultDateRange, validateDateRange } from '../utils/dateHelpers';
import SkeletonChart from '../components/SkeletonChart';

import HistoricalTempChart from '../charts/HistoricalTempChart';
import SunCycleChart from '../charts/SunCycleChart';
import PrecipHistChart from '../charts/PrecipHistChart';
import WindHistChart from '../charts/WindHistChart';
import AQHistChart from '../charts/AQHistChart';

const HistoricalAnalysis = ({ location }) => {
    const defaultRange = getDefaultDateRange();
    const [startDate, setStartDate] = useState(defaultRange.start);
    const [endDate, setEndDate] = useState(defaultRange.end);
    const [errorMsg, setErrorMsg] = useState('');
    
    const { data, isLoading, error, fetchHistorical } = useHistorical(location);

    const handleAnalyze = () => {
        if (!validateDateRange(startDate, endDate)) {
            setErrorMsg('Invalid date range. Maximum range is 2 years (730 days) and end date must be after start date.');
            return;
        }
        if (new Date(endDate) > new Date()) {
            setErrorMsg('End date cannot be in the future for historical analysis.');
            return;
        }
        setErrorMsg('');
        fetchHistorical(startDate, endDate);
    };

    const daysCount = data ? data.weather?.daily?.time?.length || 0 : 0;

    return (
        <div className="page-section">
            <div className="card" style={{ marginBottom: '2rem' }}>
                <h2 className="card-title" style={{ marginBottom: '1rem' }}>DATE RANGE SELECTOR</h2>
                <div className="date-selector" style={{ marginBottom: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>Start Date</label>
                        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>End Date</label>
                        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </div>
                    <div style={{ alignSelf: 'flex-end', paddingBottom: '2px' }}>
                        <button className="btn-primary" onClick={handleAnalyze} disabled={isLoading}>
                            {isLoading ? 'ANALYZING...' : 'ANALYZE'}
                        </button>
                    </div>
                </div>
                {errorMsg && <div style={{ color: 'var(--danger)', marginTop: '0.5rem' }}>{errorMsg}</div>}
                {error && <div style={{ color: 'var(--danger)', marginTop: '0.5rem' }}>{error}</div>}
                
                {data && !isLoading && (
                    <div style={{ color: 'var(--accent)', marginTop: '1rem' }}>
                        &gt; Analyzing {daysCount} days of historical data
                    </div>
                )}
            </div>

            {data && (
                <div className="charts-grid">
                    {isLoading ? Array.from({length: 5}).map((_, i) => <SkeletonChart key={i} />) : (
                        <>
                            <HistoricalTempChart data={data.weather?.daily} />
                            <SunCycleChart data={data.weather?.daily} />
                            <PrecipHistChart data={data.weather?.daily} />
                            <WindHistChart data={data.weather?.daily} />
                            <AQHistChart data={data.aq?.hourly} />
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default HistoricalAnalysis;
