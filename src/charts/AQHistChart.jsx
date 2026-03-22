import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, ReferenceLine, Legend } from 'recharts';

const AQHistChart = ({ data }) => {
    const [refAreaLeft, setRefAreaLeft] = useState('');
    const [refAreaRight, setRefAreaRight] = useState('');
    const [left, setLeft] = useState('dataMin');
    const [right, setRight] = useState('dataMax');

    const chartData = useMemo(() => {
        if (!data || !data.time) return [];
        
        // Aggregate hourly data into daily means
        const dailyData = {};
        
        data.time.forEach((timeStr, i) => {
            const date = timeStr.split('T')[0];
            if (!dailyData[date]) {
                dailyData[date] = { pm10Sum: 0, pm25Sum: 0, count: 0 };
            }
            if (data.pm10[i] !== null && data.pm2_5[i] !== null) {
                dailyData[date].pm10Sum += data.pm10[i];
                dailyData[date].pm25Sum += data.pm2_5[i];
                dailyData[date].count += 1;
            }
        });

        return Object.keys(dailyData).map(date => {
            const day = dailyData[date];
            return {
                dateStr: date.substring(5),
                pm10: day.count > 0 ? Number((day.pm10Sum / day.count).toFixed(1)) : null,
                pm25: day.count > 0 ? Number((day.pm25Sum / day.count).toFixed(1)) : null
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
                <h3 className="card-title">Air Quality Trends (Daily Mean μg/m³)</h3>
                {(left !== 'dataMin' || right !== 'dataMax') && (
                    <button onClick={zoomOut} className="btn-primary" style={{ padding: '0.2rem 0.6rem', fontSize: '0.9rem' }}>ZOOM OUT</button>
                )}
            </div>
            <div className="chart-wrapper">
                <div className="chart-inner">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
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
                            <Line type="monotone" dataKey="pm10" name="PM10 Mean" stroke="#ef5350" strokeWidth={2} dot={false} isAnimationActive={true} />
                            <Line type="monotone" dataKey="pm25" name="PM2.5 Mean" stroke="#ff8a65" strokeWidth={2} dot={false} isAnimationActive={true} />
                            
                            <ReferenceLine y={15} stroke="#ff8a65" strokeDasharray="3 3" label={{ position: 'top', value: 'PM2.5 WHO', fill: '#ff8a65', fontSize: 10 }} />
                            <ReferenceLine y={45} stroke="#ef5350" strokeDasharray="3 3" label={{ position: 'top', value: 'PM10 WHO', fill: '#ef5350', fontSize: 10 }} />
                            
                            {refAreaLeft && refAreaRight ? <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="var(--accent)" fillOpacity={0.2} /> : null}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
export default AQHistChart;
