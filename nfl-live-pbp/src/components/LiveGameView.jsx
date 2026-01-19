import React, { useState, useEffect, useRef } from 'react';
import { getPlayByPlay } from '../services/api';
import { summarizePlay } from '../services/ai';
import PlayCard from './PlayCard';

const LiveGameView = ({ gameId, onBack }) => {
    const [plays, setPlays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [style, setStyle] = useState(""); // User input style
    const [activeStyle, setActiveStyle] = useState(""); // Confirmed style for API calls

    // Track processed plays to avoid re-summarizing old ones if needed
    // limit cache to last 50 plays to save memory
    const [summaryCache, setSummaryCache] = useState({});

    // Polling interval reference to clear on unmount
    useEffect(() => {
        let intervalId;

        const fetchPlays = async () => {
            // console.log(`Polling PBP for game: ${gameId}`);
            const data = await getPlayByPlay(gameId);

            if (data && data.Plays) {
                // Sort newest first
                const newestPlays = [...data.Plays].reverse();

                // If we have an active style, we need to process the NEWEST play
                // Optimization: Only process the very first (newest) play if it hasn't been cached yet.
                if (activeStyle && newestPlays.length > 0) {
                    const newestPlay = newestPlays[0];
                    const cacheKey = `${newestPlay.PlayID}-${activeStyle}`;

                    if (!summaryCache[cacheKey]) {
                        // It's a new play (or new style)! Summarize it.
                        console.log("Summarizing new play with style:", activeStyle);
                        summarizePlay(newestPlay, activeStyle).then(summary => {
                            setSummaryCache(prev => ({
                                ...prev,
                                [cacheKey]: summary
                            }));
                        });
                    }
                }

                setPlays(newestPlays);
                setLoading(false);
            }
        };

        // Initial fetch
        fetchPlays();

        // Set up polling every 15 seconds
        intervalId = setInterval(fetchPlays, 15000);

        return () => clearInterval(intervalId);
    }, [gameId, activeStyle]); // Re-run polling logic if style changes 


    return (
        <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden">
            {/* Game Header Panel */}
            <div className="bg-gray-800 border-b border-gray-700 p-4 shadow-lg z-10 flex justify-between items-center gap-4">
                <button
                    onClick={onBack}
                    className="flex items-center text-gray-400 hover:text-white transition shrink-0"
                >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    Back
                </button>

                {/* AI Style Input */}
                <div className="flex-1 max-w-lg mx-auto flex items-center gap-2">
                    <input
                        type="text"
                        value={style}
                        onChange={(e) => setStyle(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') setActiveStyle(style);
                        }}
                        placeholder="Enter commentary style (e.g. 'Funny', 'Pirate')..."
                        className="w-full bg-gray-900 border border-gray-600 text-gray-200 text-sm rounded-full px-4 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder-gray-500"
                    />
                    <button
                        onClick={() => setActiveStyle(style)}
                        className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${activeStyle === style && style !== ""
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                                : 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white'
                            }`}
                    >
                        {activeStyle === style && style !== "" ? 'Active' : 'Set'}
                    </button>
                </div>

                <div className="text-center shrink-0">
                    <span className="text-xs text-blue-400 animate-pulse">● Live (15s)</span>
                </div>
            </div>

            {/* Scrollable Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900 scroll-smooth">
                {loading ? (
                    <div className="flex justify-center py-10">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    plays.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                            <p className="text-xl mb-2">Waiting for game start...</p>
                            <span className="text-sm opacity-50">No plays recorded yet.</span>
                        </div>
                    ) : (
                        plays.map((play, index) => {
                            // Check if we have an AI summary for this play IF it matches active style
                            // For now, valid summaries are only for the current active style to prevent mismatched history
                            // But we could allow looking up historical keys if we wanted to mix styles. 
                            // Let's stick to: if cached exists, show it.
                            const cacheKey = `${play.PlayID}-${activeStyle}`;
                            const summary = summaryCache[cacheKey];

                            return (
                                <PlayCard
                                    key={play.PlayID}
                                    play={play}
                                    isNew={index === 0}
                                    aiSummary={summary}
                                />
                            );
                        })
                    )
                )}
            </div>
        </div>
    );
};

export default LiveGameView;
