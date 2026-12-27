
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const generateResponse = async (message, history = []) => {
    const contents = history.map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.content }]
    }));

    contents.push({
        role: "user",
        parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents
    });

    return response.text;
};

module.exports = {
    generateResponse
};
