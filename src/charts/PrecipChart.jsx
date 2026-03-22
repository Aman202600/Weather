import React, { useState, useMemo } from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea, Legend } from 'recharts';

const PrecipChart = ({ data }) => {
    const [refAreaLeft, setRefAreaLeft] = useState('');
    const [refAreaRight, setRefAreaRight] = useState('');
    const [left, setLeft] = useState('dataMin');
    const [right, setRight] = useState('dataMax');

    const chartData = useMemo(() => {
        if (!data || !data.time) return [];
        return data.time.map((time, i) => {
            return {
                timeStr: time.split('T')[1].substring(0, 2),
                precipitation: data.precipitation[i],
                prob: data.precipitation_probability ? data.precipitation_probability[i] : null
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
                <h3 className="card-title">Precipitation (mm)</h3>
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
                            <XAxis dataKey="timeStr" stroke="var(--muted)" domain={[left, right]} type="category" allowDataOverflow />
                            <YAxis yAxisId="left" stroke="var(--muted)" />
                            {chartData[0].prob !== null && <YAxis yAxisId="right" orientation="right" stroke="var(--muted)" domain={[0, 100]} />}
                            
                            <Tooltip contentStyle={{ backgroundColor: 'var(--surface2)', borderColor: 'rgba(255,255,255,0.1)' }} />
                            <Legend />
                            <Bar yAxisId="left" dataKey="precipitation" name="Precipitation (mm)" fill="var(--accent2)" isAnimationActive={true} />
                            {chartData[0].prob !== null && (
                                <Line yAxisId="right" type="monotone" dataKey="prob" name="Probability (%)" stroke="#4fc3f7" strokeWidth={2} dot={false} isAnimationActive={true} />
                            )}
                            {refAreaLeft && refAreaRight ? <ReferenceArea yAxisId="left" x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="var(--accent)" fillOpacity={0.2} /> : null}
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
export default PrecipChart;
