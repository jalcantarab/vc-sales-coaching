
import React from 'react';
import { TranscriptEntry } from '../types';

interface TranscriptDisplayProps {
    transcript: TranscriptEntry[];
}

const TranscriptDisplay: React.FC<TranscriptDisplayProps> = ({ transcript }) => {
    return (
        <div className="max-h-[600px] overflow-y-auto space-y-4 pr-4 -mr-4">
            {transcript.map((entry, index) => (
                <div
                    key={index}
                    className={`flex flex-col ${entry.speaker === 'Speaker A' ? 'items-start' : 'items-end'}`}
                >
                    <div
                        className={`max-w-xl p-3 rounded-lg ${entry.speaker === 'Speaker A' ? 'bg-blue-900/50 rounded-bl-none' : 'bg-gray-700 rounded-br-none'}`}
                    >
                        <p className={`text-sm font-bold mb-1 ${entry.speaker === 'Speaker A' ? 'text-blue-300' : 'text-gray-300'}`}>
                            {entry.speaker}
                        </p>
                        <p className="text-gray-200">{entry.text}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default TranscriptDisplay;
