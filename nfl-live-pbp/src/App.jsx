import React, { useState } from 'react';
import GameList from './components/GameList';
import LiveGameView from './components/LiveGameView';

function App() {
  const [activeGameId, setActiveGameId] = useState(null);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans selection:bg-blue-500/30">

      {/* Header / Quit Bar */}
      <div className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 bg-gray-900/80 backdrop-blur border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-red-500" />
          <div className="h-3 w-3 rounded-full bg-yellow-500" />
          <div className="h-3 w-3 rounded-full bg-green-500" />
          <span className="ml-4 font-bold tracking-wider text-sm text-gray-400 uppercase">
            NFL Live Play-by-Play
          </span>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="text-gray-400 hover:text-white transition"
          title="Reset"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Main Content */}
      <main>
        {activeGameId ? (
          <LiveGameView
            gameId={activeGameId}
            onBack={() => setActiveGameId(null)}
          />
        ) : (
          <GameList onSelectGame={setActiveGameId} />
        )}
      </main>

    </div>
  );
}

export default App;
