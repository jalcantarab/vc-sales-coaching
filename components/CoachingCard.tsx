
import React from 'react';
import { CoachingFeedback } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { XCircleIcon } from './icons/XCircleIcon';

interface CoachingCardProps {
    feedback: CoachingFeedback;
}

const CoachingCard: React.FC<CoachingCardProps> = ({ feedback }) => {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-green-400 flex items-center mb-3">
                    <CheckCircleIcon />
                    <span className="ml-2">What Went Well</span>
                </h3>
                <ul className="space-y-2 list-inside">
                    {feedback.didWell.map((point, index) => (
                        <li key={index} className="flex items-start">
                            <span className="text-green-400 mr-2 mt-1">&#10003;</span>
                            <span className="text-gray-300">{point}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <div>
                <h3 className="text-lg font-semibold text-yellow-400 flex items-center mb-3">
                    <XCircleIcon />
                    <span className="ml-2">Missed Opportunities</span>
                </h3>
                <ul className="space-y-2 list-inside">
                    {feedback.missedOpportunities.map((point, index) => (
                       <li key={index} className="flex items-start">
                           <span className="text-yellow-400 mr-2 mt-1">&#10007;</span>
                           <span className="text-gray-300">{point}</span>
                       </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default CoachingCard;
