import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, Legend } from 'recharts';

const TempChart = ({ data }) => {
    const [isFahrenheit, setIsFahrenheit] = useState(false);
    const [refAreaLeft, setRefAreaLeft] = useState('');
    const [refAreaRight, setRefAreaRight] = useState('');
    const [left, setLeft] = useState('dataMin');
    const [right, setRight] = useState('dataMax');

    const chartData = useMemo(() => {
        if (!data || !data.time) return [];
        return data.time.map((time, i) => {
            const tempC = data.temperature_2m[i];
            const temp = isFahrenheit ? (tempC * 9/5) + 32 : tempC;
            return {
                timeStr: time.split('T')[1].substring(0, 2),
                temp: Number(temp.toFixed(1))
            };
        }).slice(0, 24);
    }, [data, isFahrenheit]);

    if (!chartData.length) return null;

    const zoom = () => {
        let leftIdx = chartData.findIndex(d => d.timeStr === refAreaLeft);
        let rightIdx = chartData.findIndex(d => d.timeStr === refAreaRight);
        if (leftIdx === rightIdx || refAreaLeft === '' || refAreaRight === '') {
            setRefAreaLeft('');
            setRefAreaRight('');
            return;
        }
        if (leftIdx > rightIdx) [leftIdx, rightIdx] = [rightIdx, leftIdx];
        setRefAreaLeft('');
        setRefAreaRight('');
        setLeft(chartData[leftIdx].timeStr);
        setRight(chartData[rightIdx].timeStr);
    };

    const zoomOut = () => {
        setLeft('dataMin');
        setRight('dataMax');
    };

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="card-title">Temperature ({isFahrenheit ? '°F' : '°C'})</h3>
                <div>
                    {(left !== 'dataMin' || right !== 'dataMax') && (
                        <button onClick={zoomOut} className="btn-primary" style={{ padding: '0.2rem 0.6rem', fontSize: '0.9rem', marginRight: '0.5rem' }}>ZOOM OUT</button>
                    )}
                    <button onClick={() => setIsFahrenheit(!isFahrenheit)} className="btn-primary" style={{ padding: '0.2rem 0.6rem', fontSize: '0.9rem' }}>
                        °C / °F
                    </button>
                </div>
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
                            <XAxis dataKey="timeStr" stroke="var(--muted)" domain={[left, right]} type="category" allowDataOverflow />
                            <YAxis stroke="var(--muted)" domain={['auto', 'auto']} />
                            <Tooltip contentStyle={{ backgroundColor: 'var(--surface2)', borderColor: 'rgba(255,255,255,0.1)' }} />
                            <Legend />
                            <Line type="monotone" dataKey="temp" name="Temperature" stroke="var(--accent)" strokeWidth={2} dot={false} isAnimationActive={true} />
                            {refAreaLeft && refAreaRight ? (
                                <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="var(--accent)" fillOpacity={0.2} />
                            ) : null}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
export default TempChart;
