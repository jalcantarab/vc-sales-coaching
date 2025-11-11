
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { SentimentDataPoint } from '../types';

interface SentimentGraphProps {
    data: SentimentDataPoint[];
}

const SentimentGraph: React.FC<SentimentGraphProps> = ({ data }) => {
    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <LineChart
                    data={data}
                    margin={{
                        top: 5,
                        right: 20,
                        left: -10,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
                    <XAxis dataKey="segment" stroke="#A0AEC0" label={{ value: 'Call Segment', position: 'insideBottom', offset: -5, fill: '#A0AEC0' }} />
                    <YAxis stroke="#A0AEC0" domain={[0, 10]} label={{ value: 'Engagement', angle: -90, position: 'insideLeft', fill: '#A0AEC0' }} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1A202C',
                            border: '1px solid #4A5568',
                            borderRadius: '0.5rem',
                        }}
                        labelStyle={{ color: '#E2E8F0' }}
                    />
                    <Legend wrapperStyle={{ color: '#E2E8F0' }} />
                    <Line type="monotone" dataKey="engagement" stroke="#2DD4BF" strokeWidth={2} activeDot={{ r: 8 }} dot={{ fill: '#2DD4BF', r: 4 }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default SentimentGraph;
