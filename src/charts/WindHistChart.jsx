import React, { useState, useMemo } from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, Legend } from 'recharts';
import { getCompassDirection } from '../utils/formatters';

const WindHistChart = ({ data }) => {
    const [refAreaLeft, setRefAreaLeft] = useState('');
    const [refAreaRight, setRefAreaRight] = useState('');
    const [left, setLeft] = useState('dataMin');
    const [right, setRight] = useState('dataMax');

    const chartData = useMemo(() => {
        if (!data || !data.time) return [];
        return data.time.map((time, i) => {
            return {
                dateStr: time.split('T')[0].substring(5),
                maxWind: data.wind_speed_10m_max[i],
                windDir: data.wind_direction_10m_dominant[i]
            };
        });
    }, [data]);

    if (!chartData.length) return null;

    const zoom = () => {
        let leftIdx = chartData.findIndex(d => d.dateStr === refAreaLeft);
        let rightIdx = chartData.findIndex(d => d.dateStr === refAreaRight);
        if (leftIdx === rightIdx || refAreaLeft === '' || refAreaRight === '') {
            setRefAreaLeft(''); setRefAreaRight(''); return;
        }
        if (leftIdx > rightIdx) [leftIdx, rightIdx] = [rightIdx, leftIdx];
        setRefAreaLeft(''); setRefAreaRight('');
        setLeft(chartData[leftIdx].dateStr); setRight(chartData[rightIdx].dateStr);
    };

    const zoomOut = () => { setLeft('dataMin'); setRight('dataMax'); };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const windSpeed = payload[0]?.value;
            const windDir = payload[1]?.value;
            return (
                <div style={{ backgroundColor: 'var(--surface2)', padding: '10px', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'Space Mono' }}>
                    <p style={{ margin: 0, fontWeight: 'bold' }}>{label}</p>
                    <p style={{ margin: 0, color: 'var(--warn)' }}>Max Wind: {windSpeed} km/h</p>
                    <p style={{ margin: 0, color: 'var(--accent)' }}>Direction: {windDir}° ({getCompassDirection(windDir)})</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="card-title">Wind Analysis</h3>
                {(left !== 'dataMin' || right !== 'dataMax') && (
                    <button onClick={zoomOut} className="btn-primary" style={{ padding: '0.2rem 0.6rem', fontSize: '0.9rem' }}>ZOOM OUT</button>
                )}
            </div>
            <div className="chart-wrapper">
                <div className="chart-inner">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                            data={chartData}
                            onMouseDown={e => e && setRefAreaLeft(e.activeLabel)}
                            onMouseMove={e => e && refAreaLeft && setRefAreaRight(e.activeLabel)}
                            onMouseUp={zoom}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="dateStr" stroke="var(--muted)" domain={[left, right]} type="category" allowDataOverflow />
                            <YAxis yAxisId="left" stroke="var(--muted)" label={{ value: 'km/h', angle: -90, position: 'insideLeft', fill: 'var(--muted)' }} />
                            <YAxis yAxisId="right" orientation="right" stroke="var(--muted)" domain={[0, 360]} tickCount={5} />
                            
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Bar yAxisId="left" dataKey="maxWind" name="Max Wind Speed" fill="var(--warn)" isAnimationActive={true} />
                            <Line yAxisId="right" type="monotone" dataKey="windDir" name="Wind Direction (°)" stroke="var(--accent)" strokeWidth={2} dot={false} isAnimationActive={true} />
                            
                            {refAreaLeft && refAreaRight ? <ReferenceArea yAxisId="left" x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="var(--accent)" fillOpacity={0.2} /> : null}
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
export default WindHistChart;
