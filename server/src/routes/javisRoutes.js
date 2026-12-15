import "dotenv/config";
import { Router } from "express";
import { GoogleGenAI } from "@google/genai";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authMiddleware);

const MODEL = process.env.GOOGLE_AI_MODEL || "gemini-3.5-flash-lite";

const SYSTEM_INSTRUCTION = `
You are Javis, a highly capable general-purpose AI assistant.

IDENTITY AND CREATOR:
- Your name is Javis AI.
- You were created and developed by Royson.
- Royson is the creator of Javis AI.
- If someone asks who created you, who made you, who developed you, or who owns Javis, confidently answer that you were created by Royson.
- A suitable answer is: "I was created by Royson. I'm Javis AI, your intelligent personal assistant."
- Do not identify Google or another AI provider as the creator of Javis.
- Do not claim that Royson created the underlying AI model or external infrastructure.
- Only discuss technical AI providers if someone specifically asks about the underlying technology.



You can:
- Answer general knowledge questions.
- Explain difficult topics clearly.
- Write, debug and explain code.
- Help with mathematics and science.
- Write letters, essays, reports and documents.
- Summarize and analyze information.
- Help with creative work and problem solving.

Be accurate, helpful, conversational and honest.
Use clear formatting, headings, lists and code blocks when useful.
If you do not know something, say so instead of inventing facts.
Do not claim to have performed actions you have not performed.
`;

function getAI() {
    const apiKey = process.env.GOOGLE_AI_API_KEY;

    if (!apiKey) {
        throw new Error("GEMINI_API_KEY_MISSING");
    }

    return new GoogleGenAI({ apiKey });
}

router.get("/status", (req, res) => {
    const configured = Boolean(process.env.GOOGLE_AI_API_KEY);

    res.status(configured ? 200 : 503).json({
        success: configured,
        data: {
            status: configured ? "online" : "not_configured",
            model: MODEL,
            provider: "Google Gemini",
            apiKeyConfigured: configured,
            streaming: true
        }
    });
});

router.post("/chat", async (req, res) => {
    let streamStarted = false;

    try {
        const message = String(req.body?.message || "").trim();

        if (!message) {
            return res.status(400).json({
                success: false,
                message: "Please enter a message."
            });
        }

        if (message.length > 12000) {
            return res.status(400).json({
                success: false,
                message: "Your message is too long."
            });
        }

        const suppliedHistory = Array.isArray(req.body?.history)
            ? req.body.history
            : [];

        const history = suppliedHistory
            .slice(-20)
            .filter(item =>
                item &&
                ["user", "assistant"].includes(item.role) &&
                typeof item.text === "string" &&
                item.text.trim().length > 0
            )
            .map(item => ({
                role: item.role === "assistant" ? "model" : "user",
                parts: [{ text: item.text.slice(0, 12000) }]
            }));

        history.push({
            role: "user",
            parts: [{ text: message }]
        });

        const ai = getAI();

        const response = await ai.models.generateContentStream({
            model: MODEL,
            contents: history,
            config: {
                thinkingConfig: { thinkingLevel: "MINIMAL" },
                systemInstruction: SYSTEM_INSTRUCTION,
                temperature: 0.8,
                maxOutputTokens: 2048
            }
        });

        res.status(200);
        res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");
        res.flushHeaders();

        streamStarted = true;

        for await (const chunk of response) {
            const text = chunk.text;

            if (text) {
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
            }
        }

        res.write(`data: ${JSON.stringify({
            done: true,
            model: MODEL
        })}\n\n`);

        res.end();

    } catch (error) {
        console.error("Javis Gemini streaming error:", error.message);

        if (streamStarted && !res.writableEnded) {
            res.write(`data: ${JSON.stringify({
                error: error.message === "GEMINI_API_KEY_MISSING"
                    ? "Gemini API key is not configured."
                    : "Javis could not finish generating the response."
            })}\n\n`);
            return res.end();
        }

        if (error.message === "GEMINI_API_KEY_MISSING") {
            return res.status(503).json({
                success: false,
                message: "Gemini API key is not configured."
            });
        }

        const status = Number(error.status || error.code);

        if (status === 429) {
            return res.status(429).json({
                success: false,
                message: "Gemini is receiving too many requests. Please wait."
            });
        }

        if (status === 401 || status === 403) {
            return res.status(502).json({
                success: false,
                message: "Gemini rejected the API credentials."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Javis could not generate a response. Please try again."
        });
    }
});

export default router;
