import express from "express";
import cors from "cors";
import OpenAI from "openai";

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Generate race location suggestions
app.post("/api/suggest", async (req, res) => {
    try {
        const { area } = req.body;
        const prompt = `Generate 10 fun, specific, recognizable places in ${area} that would be great for an Amazing Race style date. Return as a JSON array.`;
        const response = await openai.chat.completions.create({
            model: "gpt-4.1",
            messages: [
                { role: "system", content: "You generate arrays of places for an Amazing Race date." },
                { role: "user", content: prompt }
            ],
            max_tokens: 250
        });
        const text = response.choices[0].message.content.trim();
        // Try to parse JSON array from OpenAI
        let places = [];
        try {
            places = JSON.parse(text);
        } catch (e) {
            // attempt simple parse if needed
            res.status(500).json({ error: "Failed to parse suggestions" });
            return;
        }
        res.json({ places });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "AI suggestion error" });
    }
});

// Generate a riddle for a segment
app.post("/api/riddle", async (req, res) => {
    try {
        const { from, to, style } = req.body;
        const prompt = `Write a ${style} riddle clue to go from "${from}" to "${to}" in an Amazing Race date in Provo/Orem.`;
        const response = await openai.chat.completions.create({
            model: "gpt-4.1",
            messages: [
                { role: "system", content: "You generate creative race clues." },
                { role: "user", content: prompt }
            ],
            max_tokens: 60
        });
        const clue = response.choices[0].message.content.trim();
        res.json({ clue });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Riddle generation failed" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on ${PORT}`));
