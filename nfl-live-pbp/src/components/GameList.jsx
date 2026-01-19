import React, { useState, useEffect } from 'react';
import { getLiveGames } from '../services/api';

const GameList = ({ onSelectGame }) => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchGames = async () => {
            try {
                const data = await getLiveGames();
                // Sort games: Live first, then upcoming, then finished
                const sorted = data.sort((a, b) => {
                    if (a.IsInProgress && !b.IsInProgress) return -1;
                    if (!a.IsInProgress && b.IsInProgress) return 1;
                    return new Date(a.Date) - new Date(b.Date);
                });
                setGames(sorted);
            } catch (err) {
                setError(err.message || "Failed to load games data.");
            } finally {
                setLoading(false);
            }
        };
        fetchGames();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
    );

    if (error) return (
        <div className="text-center text-red-500 p-8">
            <p className="text-xl font-bold mb-2">Error Loading Games</p>
            <p>{error}</p>
            <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded"
            >
                Retry
            </button>
        </div>
    );

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-white mb-8 tracking-tight flex items-center gap-3">
                Today's Games
                {games.length > 0 && (
                    <span className="text-xs font-normal text-gray-400 bg-gray-800 px-2 py-1 rounded">
                        {games.length} Games Found
                    </span>
                )}
            </h1>

            {games.length === 0 ? (
                <div className="text-gray-400 text-center py-10 bg-gray-800/50 rounded-xl border border-gray-700">
                    No games scheduled for today ({new Date().toLocaleDateString()}).
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {games.map((game) => (
                        <div
                            key={game.GameKey}
                            onClick={() => onSelectGame(game.GlobalGameID)}
                            className={`group cursor-pointer relative overflow-hidden rounded-xl bg-gray-800/40 border p-5 transition-all duration-300 hover:bg-gray-800/60 hover:shadow-lg hover:shadow-blue-500/10 ${game.IsInProgress ? 'border-green-500/50 ring-1 ring-green-500/20' : 'border-gray-700 hover:border-blue-500/50'
                                }`}
                        >
                            <div className="flex justify-between items-center mb-4">
                                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${game.IsInProgress ? 'bg-green-500 text-black animate-pulse font-bold' :
                                    game.IsOver ? 'bg-gray-600/30 text-gray-400' : 'bg-blue-500/20 text-blue-400'
                                    }`}>
                                    {game.IsInProgress ? 'LIVE' : game.Status}
                                </span>
                                <span className="text-gray-400 text-xs font-mono">
                                    {game.TimeString || new Date(game.Date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>

                            <div className="flex justify-between items-center">
                                <div className="flex flex-col items-center flex-1">
                                    <span className="text-xl font-bold text-white uppercase">{game.AwayTeam}</span>
                                    <span className="text-sm text-gray-500">Away</span>
                                    <span className={`text-2xl font-mono mt-1 ${game.IsInProgress ? 'text-green-400' : 'text-white'}`}>
                                        {game.AwayScore ?? '-'}
                                    </span>
                                </div>

                                <div className="px-3 text-gray-600 font-bold text-sm">@</div>

                                <div className="flex flex-col items-center flex-1">
                                    <span className="text-xl font-bold text-white uppercase">{game.HomeTeam}</span>
                                    <span className="text-sm text-gray-500">Home</span>
                                    <span className={`text-2xl font-mono mt-1 ${game.IsInProgress ? 'text-green-400' : 'text-white'}`}>
                                        {game.HomeScore ?? '-'}
                                    </span>
                                </div>
                            </div>

                            {/* Quarter/Time Info for Live Games */}
                            {game.IsInProgress && (
                                <div className="mt-4 pt-3 border-t border-gray-700/50 text-center text-green-400 text-sm font-mono flex justify-center items-center gap-2">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
                                    {game.TimeRemaining ? `Q${game.Quarter} · ${game.TimeRemaining}` : 'Live'}
                                </div>
                            )}

                            {/* Hover Effect Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/0 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default GameList;
