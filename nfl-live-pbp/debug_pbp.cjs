const https = require('https');

const API_KEY = '1c5f10f7a3924bd19da250b9430e180d';
const BASE_URL = 'https://api.sportsdata.io/v3/nfl';

function fetchUrl(url) {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                console.log(`[URL: ${url.split('?')[0]}] -> Status: ${res.statusCode}, Body Length: ${data.length}`);
                if (data.length < 500) console.log("Body Preview:", data);
                try {
                    resolve(JSON.parse(data));
                } catch (e) { resolve(null); }
            });
        }).on('error', reject);
    });
}

async function run() {
    try {
        console.log("--- DEBUG ROUND 4: ALTERNATIVE IDS ---");

        // IDs from previous step
        const gameKey = '202530206';
        const scoreID = '19446'; // GlobalGameID / ScoreID

        // 1. Try ScoreID on PlayByPlay
        console.log(`\n1. Testing PlayByPlay with ScoreID: ${scoreID}`);
        await fetchUrl(`${BASE_URL}/pbp/json/PlayByPlay/${scoreID}?key=${API_KEY}`);

        // 2. Try PlayByPlayDelta (Recent updates)
        console.log(`\n2. Testing PlayByPlayDelta with GameKey: ${gameKey}`);
        // "Returns plays that have changed in the last X minutes". Let's try "1" minute? Or just default.
        // Documentation says: GET /pbp/json/PlayByPlayDelta/{Season}/{Week}/{Minutes}
        // We are Season 2025, Week 2 (PostSeason? No, 2025REG Week 2? Wait.)

        // Let's re-verify specific Season/Week from the Game Object.
        // Game Object said: Season: 2025, Week: 2, SeasonType: 3 (PostSeason)
        const season = '2025POST'; // Maybe? Or just 2025?
        // Let's try a few combos

        const urlDiff = `${BASE_URL}/pbp/json/PlayByPlayDelta/${season}/2/10?key=${API_KEY}`;
        await fetchUrl(urlDiff);

    } catch (err) {
        console.error(err);
    }
}

run();
