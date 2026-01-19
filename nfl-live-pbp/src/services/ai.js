const API_KEY = import.meta.env.VITE_XAI_API_KEY;
const API_URL = 'https://api.x.ai/v1/chat/completions';
const MODEL = 'grok-3-mini';

/**
 * Summarizes a play using the Grok API in a specific style.
 * 
 * @param {Object} playData - The full JSON object of the play.
 * @param {string} style - The user-defined commentary style (e.g., "Funny", "Technical").
 * @returns {Promise<string>} - The summarized text.
 */
export const summarizePlay = async (playData, style) => {
    if (!style || !style.trim()) return playData.Description;

    // Construct a concise prompt for the AI
    const prompt = `
    You are an NFL commentator. 
    Style: "${style}".
    
    Here is the official play data:
    ${JSON.stringify(playData)}

    Task: Summarize this play in one or two sentences using the requested style. 
    Focus on the key outcome (yards, down change, score). 
    Do not be overly verbose. Just the commentary.
  `;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [
                    { role: "system", content: "You are a helpful, creative NFL commentator." },
                    { role: "user", content: prompt }
                ],
                stream: false,
                temperature: 0.7 // Creativity balance
            })
        });

        if (!response.ok) {
            console.error("AI API Error:", response.status, response.statusText);
            return playData.Description; // Fallback to original
        }

        const data = await response.json();
        return data.choices[0].message.content;

    } catch (error) {
        console.error("AI Service Error:", error);
        return playData.Description; // Fallback to original
    }
};
