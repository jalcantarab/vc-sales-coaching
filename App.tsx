
import React, { useState, useCallback } from 'react';
import { CoachingFeedback, SentimentDataPoint, TranscriptEntry } from './types';
import { generateCoachingFeedback, analyzeSentiment, transcribeAndDiarize } from './services/geminiService';
import FileUpload from './components/FileUpload';
import TranscriptDisplay from './components/TranscriptDisplay';
import SentimentGraph from './components/SentimentGraph';
import CoachingCard from './components/CoachingCard';
import { LoadingSpinner } from './components/icons/LoadingSpinner';

const App: React.FC = () => {
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<{
        transcript: TranscriptEntry[];
        sentimentData: SentimentDataPoint[];
        coachingFeedback: CoachingFeedback;
    } | null>(null);

    const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
    const [pastedTranscript, setPastedTranscript] = useState<string>('');

    const resetState = () => {
        setAudioFile(null);
        setIsLoading(false);
        setError(null);
        setAnalysisResult(null);
        setPastedTranscript('');
        setInputMode('upload');
    };

    const handleFileChange = (file: File) => {
        setAudioFile(file);
        performFileAnalysis(file);
    };

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = (error) => reject(error);
        });
    };

    const performFileAnalysis = useCallback(async (file: File) => {
        if (!file) return;

        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);

        try {
            const audioBase64 = await fileToBase64(file);
            const mimeType = file.type;

            // Step 1: Transcribe and Diarize
            const transcript = await transcribeAndDiarize(audioBase64, mimeType);
            if (!transcript || transcript.length === 0) {
                throw new Error("Failed to generate transcript.");
            }
            
            const fullTranscriptText = transcript.map(t => `${t.speaker}: ${t.text}`).join('\n');

            // Step 2 & 3: Run sentiment analysis and coaching feedback generation in parallel
            const [sentimentData, coachingFeedback] = await Promise.all([
                analyzeSentiment(fullTranscriptText),
                generateCoachingFeedback(fullTranscriptText)
            ]);

            if (!sentimentData || sentimentData.length === 0) {
                 throw new Error("Failed to generate sentiment analysis.");
            }
            if (!coachingFeedback || !coachingFeedback.didWell || !coachingFeedback.missedOpportunities) {
                throw new Error("Failed to generate coaching feedback.");
            }

            setAnalysisResult({ transcript, sentimentData, coachingFeedback });

        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An unknown error occurred during analysis.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    const parseTranscript = (rawText: string): TranscriptEntry[] => {
        if (!/speaker (a|b):/i.test(rawText)) {
            return [{ speaker: 'Transcript', text: rawText }];
        }
        
        const segments = rawText.split(/(?=Speaker (A|B):)/gi);

        return segments
            .map(segment => segment.trim())
            .filter(segment => segment)
            .map(segment => {
                const parts = segment.split(/:\s*/);
                const speaker = parts.shift() || 'Unknown';
                const text = parts.join(': ').trim();
                return { speaker, text };
            });
    };

    const performTextAnalysis = useCallback(async (transcriptText: string) => {
        if (!transcriptText.trim()) return;

        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);

        try {
            // Step 1: Parse the pasted transcript
            const transcript = parseTranscript(transcriptText);
            
            // Step 2 & 3: Run sentiment analysis and coaching feedback generation in parallel
            const [sentimentData, coachingFeedback] = await Promise.all([
                analyzeSentiment(transcriptText),
                generateCoachingFeedback(transcriptText)
            ]);

            if (!sentimentData || sentimentData.length === 0) {
                 throw new Error("Failed to generate sentiment analysis.");
            }
            if (!coachingFeedback || !coachingFeedback.didWell || !coachingFeedback.missedOpportunities) {
                throw new Error("Failed to generate coaching feedback.");
            }

            setAnalysisResult({ transcript, sentimentData, coachingFeedback });

        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An unknown error occurred during analysis.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center h-96">
                    <LoadingSpinner />
                    <p className="mt-4 text-lg text-gray-400">Analyzing, this may take a moment...</p>
                </div>
            );
        }

        if (error) {
            return (
                <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative text-center">
                    <strong className="font-bold">Error:</strong>
                    <span className="block sm:inline ml-2">{error}</span>
                    <button onClick={resetState} className="ml-4 bg-red-700 text-white font-bold py-1 px-3 rounded hover:bg-red-600">Try Again</button>
                </div>
            );
        }

        if (analysisResult) {
            return (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg">
                            <h2 className="text-xl font-semibold mb-4 text-cyan-300 border-b border-gray-700 pb-2">Sentiment & Engagement</h2>
                            <SentimentGraph data={analysisResult.sentimentData} />
                        </div>
                        <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg">
                             <h2 className="text-xl font-semibold mb-4 text-cyan-300 border-b border-gray-700 pb-2">Call Transcript</h2>
                            <TranscriptDisplay transcript={analysisResult.transcript} />
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                         <div className="bg-gray-800/50 p-6 rounded-xl shadow-lg sticky top-24">
                            <h2 className="text-xl font-semibold mb-4 text-cyan-300 border-b border-gray-700 pb-2">AI Coaching Card</h2>
                            <CoachingCard feedback={analysisResult.coachingFeedback} />
                        </div>
                    </div>
                </div>
            );
        }

        const activeTabClasses = "bg-gray-700 text-cyan-400";
        const inactiveTabClasses = "text-gray-400 hover:bg-gray-800 hover:text-cyan-300";
        const tabButtonBase = "px-6 py-3 font-semibold rounded-t-lg transition-colors duration-200 focus:outline-none";

        return (
            <div className="max-w-4xl mx-auto">
                <div className="flex justify-center mb-0 border-b border-gray-700">
                    <button onClick={() => setInputMode('upload')} className={`${tabButtonBase} ${inputMode === 'upload' ? activeTabClasses : inactiveTabClasses}`}>
                        Upload Audio
                    </button>
                    <button onClick={() => setInputMode('paste')} className={`${tabButtonBase} ${inputMode === 'paste' ? activeTabClasses : inactiveTabClasses}`}>
                        Paste Transcript
                    </button>
                </div>
                <div className="bg-gray-800/50 rounded-b-lg p-8">
                    {inputMode === 'upload' ? (
                        <FileUpload onFileChange={handleFileChange} />
                    ) : (
                        <div>
                            <textarea
                                className="w-full h-64 p-4 bg-gray-800 border-2 border-gray-600 rounded-lg text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-200 resize-none"
                                placeholder="Paste your call transcript here. For best results, format each line like 'Speaker A: ...' or 'Speaker B: ...'"
                                value={pastedTranscript}
                                onChange={(e) => setPastedTranscript(e.target.value)}
                            />
                            <button
                                onClick={() => performTextAnalysis(pastedTranscript)}
                                disabled={!pastedTranscript.trim() || isLoading}
                                className="mt-4 w-full bg-cyan-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-cyan-600 transition duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                                Analyze Transcript
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
            <style>{`.animate-fade-in { animation: fadeIn 0.5s ease-in-out; } @keyframes fadeIn { 0% { opacity: 0; } 100% { opacity: 1; } }`}</style>
            <header className="bg-gray-800/50 backdrop-blur-sm p-4 sticky top-0 z-10 border-b border-gray-700">
                <div className="container mx-auto flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-cyan-400">Sales Call Coaching AI</h1>
                    {analysisResult && (
                        <button
                            onClick={resetState}
                            className="bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-cyan-600 transition duration-300"
                        >
                            Analyze Another Call
                        </button>
                    )}
                </div>
            </header>

            <main className="container mx-auto p-4 md:p-8">
                {renderContent()}
            </main>
        </div>
    );
};

export default App;
