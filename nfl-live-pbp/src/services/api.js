const API_KEY = import.meta.env.VITE_SPORTSDATA_KEY;
const BASE_URL = 'https://api.sportsdata.io/v3/nfl';

/**
 * Fetch games for today using Local Time.
 * 
 * CRITICAL FIX: 
 * We must use local time (e.g., Eastern US time) to determine "Today".
 * Using .toISOString() converts to UTC, which pushes late night games into "Tomorrow".
 */
export const getLiveGames = async () => {
    try {
        // Get local date string in YYYY-MM-DD format
        // 'en-CA' locale outputs YYYY-MM-DD
        const today = new Date().toLocaleDateString('en-CA');

        console.log(`Fetching games for Date: ${today}`);

        // We use ScoresByDate as it correctly handles PostSeason games automatically
        // unlike ScoresByWeek which requires specifying SeasonType=3 explicitly.
        const response = await fetch(`${BASE_URL}/scores/json/ScoresByDate/${today}?key=${API_KEY}`);
        if (!response.ok) throw new Error('Failed to fetch games');

        const games = await response.json();
        console.log(`Found ${games.length} games.`);
        return games;
    } catch (error) {
        console.error("Error fetching games:", error);
        return [];
    }
};

/**
 * Fetch Play-by-Play data for a specific game.
 * @param {string} gameKey - The unique GameID or GameKey.
 */
export const getPlayByPlay = async (gameKey) => {
    try {
        const response = await fetch(`${BASE_URL}/pbp/json/PlayByPlay/${gameKey}?key=${API_KEY}`);
        if (!response.ok) throw new Error('Failed to fetch play-by-play');

        const pbpData = await response.json();
        return pbpData;
    } catch (error) {
        console.error("Error fetching play-by-play:", error);
        return null;
    }
};
