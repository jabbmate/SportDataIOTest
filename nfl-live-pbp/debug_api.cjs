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
                } catch (e) {
                    console.log("Error parsing JSON for URL: " + url);
                    console.log("Raw Response start:", data.substring(0, 100));
                    resolve(null);
                }
            });
        }).on('error', reject);
    });
}

async function run() {
    try {
        console.log("--- DEBUGGING SPORTSDATAIO API ---");

        // 1. Check Date
        console.log("Local Time:", new Date().toString());

        // 2. Check Current Season
        const season = await fetchUrl(`${BASE_URL}/scores/json/CurrentSeason?key=${API_KEY}`);
        console.log("Current Season:", season);

        // 3. Check Current Week
        const week = await fetchUrl(`${BASE_URL}/scores/json/CurrentWeek?key=${API_KEY}`);
        console.log("Current Week:", week);

        // 4. Fetch Games for that Season/Week
        if (season && week) {
            const games = await fetchUrl(`${BASE_URL}/scores/json/ScoresByWeek/${season}/${week}?key=${API_KEY}`);
            console.log(`Games found for ${season} Week ${week}:`, games ? games.length : 0);

            if (games && games.length > 0) {
                console.log("First 3 Games Matchups:");
                games.slice(0, 3).forEach(g => {
                    console.log(`- ${g.AwayTeam} vs ${g.HomeTeam} (${g.Date}) [Status: ${g.Status}, InProgress: ${g.IsInProgress}]`);
                });

                // Look for Rams vs Bears (LAR vs CHI)
                const ramsGame = games.find(g => (g.AwayTeam === 'LAR' && g.HomeTeam === 'CHI') || (g.AwayTeam === 'CHI' && g.HomeTeam === 'LAR'));
                if (ramsGame) {
                    console.log("\n!!! FOUND RAMS vs BEARS GAME !!!");
                    console.log(ramsGame);
                } else {
                    console.log("\n... Rams vs Bears NOT found in this week's data.");
                }
            }
        }

        // 5. Check "AreAnyGamesInProgress" endpoint
        const inProgress = await fetchUrl(`${BASE_URL}/scores/json/AreAnyGamesInProgress?key=${API_KEY}`);
        console.log("\nAreAnyGamesInProgress:", inProgress);

    } catch (err) {
        console.error("Debug Script Error:", err);
    }
}

run();
