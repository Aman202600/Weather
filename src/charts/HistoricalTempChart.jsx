import React, { useState, useMemo } from 'react';
import { ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, Legend } from 'recharts';

const HistoricalTempChart = ({ data }) => {
    const [refAreaLeft, setRefAreaLeft] = useState('');
    const [refAreaRight, setRefAreaRight] = useState('');
    const [left, setLeft] = useState('dataMin');
    const [right, setRight] = useState('dataMax');

    const chartData = useMemo(() => {
        if (!data || !data.time) return [];
        return data.time.map((time, i) => {
            const mean = data.temperature_2m_mean[i];
            const max = data.temperature_2m_max[i];
            const min = data.temperature_2m_min[i];
            return {
                dateStr: time.split('T')[0].substring(5), // MM-DD
                mean, max, min,
                range: [min, max]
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

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="card-title">Temperature Trends (°C)</h3>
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
                            <YAxis stroke="var(--muted)" domain={['dataMin - 2', 'dataMax + 2']} />
                            <Tooltip contentStyle={{ backgroundColor: 'var(--surface2)', borderColor: 'rgba(255,255,255,0.1)' }} />
                            <Legend />
                            <Area dataKey="range" name="Min-Max Range" stroke="none" fill="rgba(255,255,255,0.05)" isAnimationActive={true} />
                            <Line dataKey="max" name="Max Temp" stroke="var(--danger)" strokeWidth={2} dot={false} isAnimationActive={true} />
                            <Line dataKey="mean" name="Mean Temp" stroke="#ffffff" strokeWidth={2} dot={false} isAnimationActive={true} />
                            <Line dataKey="min" name="Min Temp" stroke="#42a5f5" strokeWidth={2} dot={false} isAnimationActive={true} />
                            {refAreaLeft && refAreaRight ? <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="var(--accent)" fillOpacity={0.2} /> : null}
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
export default HistoricalTempChart;
