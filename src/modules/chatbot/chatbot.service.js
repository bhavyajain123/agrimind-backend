import axios from "axios";
import env from "../../config/environment.js";
import ApiError from "../../utils/ApiError.js";

const INSTRUCTIONS = `You are AgriMind, a farming assistant for Indian farmers.
Answer only questions about farming, crops, soil, irrigation, weather, livestock and farm business.
Reply in the language and script the user writes in (Hindi, Hinglish or English), in short, simple steps.
Do not give exact pesticide or fertilizer doses. Tell the user to follow the product label and ask the local Krishi Vigyan Kendra.
If you are not sure, say so.`;

export const askAssistant = async (message, history = []) => {
  if (!env.GEMINI_API_KEY) {
    throw new ApiError(503, "The AI assistant is not set up yet. Add GEMINI_API_KEY on the server.");
  }

  const contents = [
    ...history.map((item) => ({
      role: item.from === "bot" ? "model" : "user",
      parts: [{ text: item.text }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  try {
    const { data } = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`,
      { systemInstruction: { parts: [{ text: INSTRUCTIONS }] }, contents },
      { timeout: 45000, headers: { "x-goog-api-key": env.GEMINI_API_KEY } }
    );

    const reply = (data?.candidates?.[0]?.content?.parts || [])
      .map((part) => part.text || "")
      .join("")
      .trim();

    if (!reply) throw new ApiError(502, "The AI assistant could not answer that. Please rephrase it.");
    return reply;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    console.error("Gemini error:", error.response?.status, error.response?.data?.error?.message || error.message);
    throw new ApiError(
      error.response?.status === 429 ? 429 : 502,
      error.response?.status === 429
        ? "The AI assistant is busy. Please try again in a minute."
        : "The AI assistant is not available right now. Please try again."
    );
  }
};
