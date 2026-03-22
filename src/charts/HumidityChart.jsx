import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea } from 'recharts';

const HumidityChart = ({ data }) => {
    const [refAreaLeft, setRefAreaLeft] = useState('');
    const [refAreaRight, setRefAreaRight] = useState('');
    const [left, setLeft] = useState('dataMin');
    const [right, setRight] = useState('dataMax');

    const chartData = useMemo(() => {
        if (!data || !data.time) return [];
        return data.time.map((time, i) => {
            return {
                timeStr: time.split('T')[1].substring(0, 2),
                humidity: data.relative_humidity_2m[i]
            };
        }).slice(0, 24);
    }, [data]);

    if (!chartData.length) return null;

    const zoom = () => {
        let leftIdx = chartData.findIndex(d => d.timeStr === refAreaLeft);
        let rightIdx = chartData.findIndex(d => d.timeStr === refAreaRight);
        if (leftIdx === rightIdx || refAreaLeft === '' || refAreaRight === '') {
            setRefAreaLeft(''); setRefAreaRight(''); return;
        }
        if (leftIdx > rightIdx) [leftIdx, rightIdx] = [rightIdx, leftIdx];
        setRefAreaLeft(''); setRefAreaRight('');
        setLeft(chartData[leftIdx].timeStr); setRight(chartData[rightIdx].timeStr);
    };

    const zoomOut = () => { setLeft('dataMin'); setRight('dataMax'); };

    return (
        <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="card-title">Relative Humidity (%)</h3>
                {(left !== 'dataMin' || right !== 'dataMax') && (
                    <button onClick={zoomOut} className="btn-primary" style={{ padding: '0.2rem 0.6rem', fontSize: '0.9rem' }}>ZOOM OUT</button>
                )}
            </div>
            <div className="chart-wrapper">
                <div className="chart-inner">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={chartData}
                            onMouseDown={e => e && setRefAreaLeft(e.activeLabel)}
                            onMouseMove={e => e && refAreaLeft && setRefAreaRight(e.activeLabel)}
                            onMouseUp={zoom}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="timeStr" stroke="var(--muted)" domain={[left, right]} type="category" allowDataOverflow />
                            <YAxis stroke="var(--muted)" domain={[0, 100]} />
                            <Tooltip contentStyle={{ backgroundColor: 'var(--surface2)', borderColor: 'rgba(255,255,255,0.1)' }} />
                            <Area type="monotone" dataKey="humidity" name="Humidity" stroke="#4fc3f7" fill="#4fc3f7" fillOpacity={0.2} isAnimationActive={true} />
                            {refAreaLeft && refAreaRight ? <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="var(--accent)" fillOpacity={0.2} /> : null}
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
export default HumidityChart;
