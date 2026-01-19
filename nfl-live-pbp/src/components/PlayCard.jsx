import React from 'react';

const PlayCard = ({ play, isNew, aiSummary }) => {
    // Parsing details
    const {
        Type,              // "Run", "Pass", "FieldGoal", etc.
        Description,
        Down,
        Distance,
        YardLine,
        YardsGained,
        ScoreChange,
        TimeRemaining,
        QuarterName
    } = play;

    // Determine card color based on play type/result
    const getBorderColor = () => {
        if (ScoreChange > 0) return 'border-green-500';
        if (Type === 'Interception' || Type === 'Fumble') return 'border-red-500';
        if (YardsGained >= 10) return 'border-blue-400';
        return 'border-gray-700';
    };

    return (
        <div className={`
      relative p-4 mb-3 rounded-lg border-l-4 bg-gray-800/80 backdrop-blur shadow-md
      transform transition-all duration-500 ease-out
      ${getBorderColor()}
      ${isNew ? 'animate-slide-in translate-y-0 opacity-100' : 'translate-y-0 opacity-100'}
    `}>
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    {QuarterName && <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">Q{QuarterName} {TimeRemaining}</span>}
                    {Down && Distance && (
                        <span className="text-xs font-mono text-blue-300">
                            {Down}{([1, 2, 3].includes(Down) ? (
                                Down === 1 ? 'st' : (Down === 2 ? 'nd' : 'rd')
                            ) : 'th')} & {Distance}
                        </span>
                    )}
                </div>
                {ScoreChange !== 0 && (
                    <span className="text-sm font-bold text-green-400">
                        +{ScoreChange} PTS
                    </span>
                )}
            </div>

            {aiSummary ? (
                <div className="relative group mt-1 mb-2">
                    <p className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300 font-medium text-sm leading-relaxed italic">
                        "{aiSummary}"
                    </p>
                    <div className="absolute -top-3 -right-0 text-[9px] text-purple-400 opacity-70 border border-purple-500/30 rounded px-1 bg-gray-900/50">
                        Grok AI
                    </div>
                </div>
            ) : (
                <p className="text-gray-200 text-sm leading-relaxed">
                    {Description}
                </p>
            )}

            {/* Yard Line indicator if available */}
            {YardLine && (
                <div className="mt-2 text-xs text-gray-500 text-right">
                    Ball at {YardLine > 50 ? `OPP ${100 - YardLine}` : `OWN ${YardLine}`}
                </div>
            )}
        </div>
    );
};

export default PlayCard;
