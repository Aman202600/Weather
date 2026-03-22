import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea } from 'recharts';

const VisibilityChart = ({ data }) => {
    const [refAreaLeft, setRefAreaLeft] = useState('');
    const [refAreaRight, setRefAreaRight] = useState('');
    const [left, setLeft] = useState('dataMin');
    const [right, setRight] = useState('dataMax');

    const chartData = useMemo(() => {
        if (!data || !data.time || !data.visibility) return [];
        return data.time.map((time, i) => {
            return {
                timeStr: time.split('T')[1].substring(0, 2),
                visibility: Number((data.visibility[i] / 1000).toFixed(1))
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
                <h3 className="card-title">Visibility (km)</h3>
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
                            <XAxis dataKey="timeStr" stroke="var(--muted)" domain={[left, right]} type="category" allowDataOverflow />
                            <YAxis stroke="var(--muted)" />
                            <Tooltip contentStyle={{ backgroundColor: 'var(--surface2)', borderColor: 'rgba(255,255,255,0.1)' }} />
                            <Line type="monotone" dataKey="visibility" name="Visibility" stroke="var(--success)" strokeWidth={2} dot={false} isAnimationActive={true} />
                            {refAreaLeft && refAreaRight ? <ReferenceArea x1={refAreaLeft} x2={refAreaRight} strokeOpacity={0.3} fill="var(--accent)" fillOpacity={0.2} /> : null}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
export default VisibilityChart;
