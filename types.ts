
export interface TranscriptEntry {
    speaker: string;
    text: string;
}

export interface SentimentDataPoint {
    segment: number;
    engagement: number;
}

export interface CoachingFeedback {
    didWell: string[];
    missedOpportunities: string[];
}
