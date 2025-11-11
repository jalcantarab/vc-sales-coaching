
import { GoogleGenAI, Type } from "@google/genai";
import { CoachingFeedback, SentimentDataPoint, TranscriptEntry } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const safeJsonParse = <T,>(jsonString: string): T | null => {
    try {
        // The model might return markdown with json, so we need to clean it up
        const cleanedString = jsonString.replace(/^```json\n?/, '').replace(/```$/, '');
        return JSON.parse(cleanedString);
    } catch (error) {
        console.error("Failed to parse JSON:", error);
        return null;
    }
};

export async function transcribeAndDiarize(audioBase64: string, mimeType: string): Promise<TranscriptEntry[]> {
    const prompt = `You are an expert in audio transcription and diarization. Transcribe the following audio of a sales call.
    Diarize the transcript, labeling the speakers as "Speaker A" (the salesperson) and "Speaker B" (the customer).
    Provide the output as a JSON array of objects, where each object has "speaker" and "text" properties.
    Ensure the entire conversation is transcribed accurately.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: {
            parts: [
                { text: prompt },
                {
                    inlineData: {
                        data: audioBase64,
                        mimeType: mimeType
                    }
                }
            ]
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        speaker: { type: Type.STRING },
                        text: { type: Type.STRING },
                    },
                    required: ["speaker", "text"],
                },
            },
        }
    });

    const result = safeJsonParse<TranscriptEntry[]>(response.text);
    if (!result) {
        throw new Error("Could not parse transcript from API response.");
    }
    return result;
}

export async function analyzeSentiment(transcriptText: string): Promise<SentimentDataPoint[]> {
     const prompt = `Analyze the sentiment and engagement level of this sales call transcript.
     Divide the call into 10 sequential segments. For each segment, provide an engagement score from 0 (very low engagement) to 10 (very high engagement).
     Output a JSON array of 10 objects, where each object has 'segment' (from 1 to 10) and 'engagement' (the score).`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${prompt}\n\nTranscript:\n${transcriptText}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        segment: { type: Type.NUMBER },
                        engagement: { type: Type.NUMBER },
                    },
                    required: ["segment", "engagement"],
                },
            },
        }
    });

    const result = safeJsonParse<SentimentDataPoint[]>(response.text);
    if (!result) {
        throw new Error("Could not parse sentiment data from API response.");
    }
    return result;
}


export async function generateCoachingFeedback(transcriptText: string): Promise<CoachingFeedback> {
    const prompt = `You are an expert sales coach. Analyze the following sales call transcript between a salesperson (Speaker A) and a customer (Speaker B).
    Based on the conversation, identify exactly 3 things the salesperson did well that they should continue doing, and 3 significant missed opportunities where they could improve.
    Be specific and provide actionable feedback.
    Provide the output as a JSON object with two keys: "didWell" and "missedOpportunities".
    Each key should have a value of an array containing three descriptive strings.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: `${prompt}\n\nTranscript:\n${transcriptText}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    didWell: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    },
                    missedOpportunities: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    },
                },
                required: ["didWell", "missedOpportunities"],
            },
        }
    });
    
    const result = safeJsonParse<CoachingFeedback>(response.text);
    if (!result) {
        throw new Error("Could not parse coaching feedback from API response.");
    }
    return result;
}
