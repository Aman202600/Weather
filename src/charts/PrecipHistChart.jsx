import React, { useState, useMemo } from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, Legend } from 'recharts';

const PrecipHistChart = ({ data }) => {
    const [refAreaLeft, setRefAreaLeft] = useState('');
    const [refAreaRight, setRefAreaRight] = useState('');
    const [left, setLeft] = useState('dataMin');
    const [right, setRight] = useState('dataMax');

    const chartData = useMemo(() => {
        if (!data || !data.time) return [];
        let rollingSum = 0;
        const windowSize = 7;
        
        return data.time.map((time, i) => {
            const precip = data.precipitation_sum[i] || 0;
            
            // Calculate 7-day rolling avg
            let avg = null;
            if (i >= windowSize - 1) {
                let sum = 0;
                for (let j = 0; j < windowSize; j++) {
                    sum += data.precipitation_sum[i - j] || 0;
                }
                avg = Number((sum / windowSize).toFixed(2));
            }

            return {
                dateStr: time.split('T')[0].substring(5),
                precip,
                avg7d: avg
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
                <h3 className="card-title">Total Precipitation (mm)</h3>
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
                            <YAxis stroke="var(--muted)" />
                            <Tooltip contentStyle={{ backgroundColor: 'var(--surface2)', borderColor: 'rgba(255,255,255,0.1)' }} />
                            <Legend />
                            <Bar dataKey="precip" name="Daily Precip (mm)" fill="#29b6f6" isAnimationActive={true} />
                            <Line type="monotone" dataKey="avg7d" name="7-Day Avg" stroke="var(--accent)" strokeWidth={2} dot={false} isAnimationActive={true} />
                            {refAreaLeft && refAreaRight ? <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="var(--accent)" fillOpacity={0.2} /> : null}
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
export default PrecipHistChart;
