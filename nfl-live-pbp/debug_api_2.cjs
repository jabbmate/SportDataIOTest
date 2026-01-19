const https = require('https');

const API_KEY = '1c5f10f7a3924bd19da250b9430e180d';
const BASE_URL = 'https://api.sportsdata.io/v3/nfl';

function fetchUrl(url) {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) { resolve(null); }
            });
        }).on('error', reject);
    });
}

async function run() {
    try {
        console.log("--- DEBUG ROUND 2 ---");

        // 1. Search for ANY Live Game in Week 2 (since API returned Week 2)
        console.log("Checking Week 2 for Live Games...");
        const gamesWeek2 = await fetchUrl(`${BASE_URL}/scores/json/ScoresByWeek/2025/2?key=${API_KEY}`);

        if (gamesWeek2) {
            const liveGames = gamesWeek2.filter(g => g.IsInProgress === true);
            console.log(`Found ${liveGames.length} live games in Week 2.`);
            if (liveGames.length > 0) {
                console.log("Live Game Details:", liveGames[0]);
            }
        }

        // 2. Check Real World Date (2026-01-18)
        const todayStr = '2026-01-18';
        console.log(`\nChecking Specific Date: ${todayStr} (Real World Divisional Round)`);
        const gamesToday = await fetchUrl(`${BASE_URL}/scores/json/ScoresByDate/${todayStr}?key=${API_KEY}`);

        if (gamesToday && gamesToday.length > 0) {
            console.log(`Found ${gamesToday.length} games for ${todayStr}.`);
            console.log(gamesToday[0]);
        } else {
            console.log(`NO games found for ${todayStr}.`);
        }

    } catch (err) {
        console.error(err);
    }
}

run();
