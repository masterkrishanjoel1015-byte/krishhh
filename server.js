
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Open your website through this server
app.use(express.static(__dirname));

app.get("/api/status", (req, res) => {
    res.json({ connected: true, message: "AI server is running." });
});

app.post("/api/chat", async (req, res) => {
    try {
        const { GoogleGenAI } = await import("@google/genai");

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                error: "Gemini API key is missing. Check your .env file."
            });
        }

        const { message, language, history } = req.body;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                error: "Please enter a valid message."
            });
        }

        const ai = new GoogleGenAI({ apiKey });

        const languageNames = {
            "en-US": "English",
            "ta-IN": "Tamil",
            "ms-MY": "Malay",
            "zh-CN": "Chinese",
            "hi-IN": "Hindi",
            "te-IN": "Telugu",
            "ml-IN": "Malayalam",
            "ja-JP": "Japanese",
            "ko-KR": "Korean",
            "ar-SA": "Arabic",
            "fr-FR": "French",
            "es-ES": "Spanish",
            "de-DE": "German",
            "id-ID": "Indonesian"
        };

        const selectedLanguage =
            languageNames[language] || "English";

        const safeHistory = Array.isArray(history)
            ? history.slice(-16).filter(item =>
                item &&
                ["user", "assistant"].includes(item.role) &&
                typeof item.content === "string"
            )
            : [];

        const contents = safeHistory.map(item => ({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: item.content.slice(0, 4000) }]
        }));

        // Add the current message only if it is not already in history
        const lastMessage = safeHistory[safeHistory.length - 1];

        if (!lastMessage || lastMessage.content !== message) {
            contents.push({
                role: "user",
                parts: [{ text: message }]
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: contents,
            config: {
                systemInstruction: `
You are a caring AI companion for a student wellbeing
website called Overthinking Helper.

Your personality:
- Kind, warm, patient and understanding.
- Give natural, meaningful and varied responses.
- Understand the user's actual message.
- Do not repeat the same generic reply.
- Remember the conversation context while replying.
- Ask gentle follow-up questions when appropriate.
- Give practical, small and positive suggestions.
- Never judge, shame or insult the user.
- Do not pretend to be a human or a licensed therapist.
- Do not diagnose mental health conditions.
- If someone may be in immediate danger or thinking
  about suicide, encourage them to contact local
  emergency services or a trusted person immediately.

LANGUAGE:
Always respond in ${selectedLanguage}.
Use simple, natural language.
If the user writes in Tanglish, understand the meaning
and respond naturally in Tamil or the selected language.

Keep most replies friendly and easy to understand.
`
            }
        });

        const reply = response.text;

        if (!reply) {
            throw new Error("The AI returned an empty response.");
        }

        res.json({ reply });

    } catch (error) {
        console.error("Gemini error:", error.message);

        res.status(500).json({
            error: "AI could not generate a reply. Please check the server and API key."
        });
    }
});

app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("Overthinking Helper AI is ready!");
    console.log("Open: http://localhost:3000/ai-companion.html");
    console.log("--------------------------------");
});
