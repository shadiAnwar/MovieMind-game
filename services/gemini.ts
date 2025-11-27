import { GoogleGenAI, Type } from "@google/genai";
import { GuessResult } from '../types';

// Initialize Gemini
// NOTE: We assume process.env.API_KEY is available.
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const modelId = "gemini-2.5-flash";

/**
 * Checks if the user's guess matches the target movie using AI.
 */
export const checkGuessWithAI = async (
  targetTitle: string,
  userGuess: string
): Promise<GuessResult> => {
  if (!apiKey) {
    // Fallback if no API key (string comparison)
    const normalizedGuess = userGuess.toLowerCase().trim();
    const normalizedTarget = targetTitle.toLowerCase().trim();
    const isCorrect = normalizedTarget.includes(normalizedGuess) || normalizedGuess.includes(normalizedTarget);
    return {
      isCorrect,
      message: isCorrect ? "Correct!" : "Try again!",
    };
  }

  try {
    const prompt = `
      Target Movie: "${targetTitle}"
      User Guess: "${userGuess}"
      
      Task: Determine if the user's guess is referring to the Target Movie.
      Rules:
      1. Accept minor spelling errors.
      2. Accept partial titles if they are unique enough (e.g. "Guardians 2" for "Guardians of the Galaxy Vol 2").
      3. Accept descriptions if they clearly identify the movie (e.g., "That dinosaur park movie").
      4. Reject generic guesses (e.g., "Action movie", "The one with the guy").
      
      Respond with a JSON object.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCorrect: { type: Type.BOOLEAN },
            message: { type: Type.STRING, description: "A witty, short 1-sentence response reacting to the guess as a movie critic." },
          },
          required: ["isCorrect", "message"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      isCorrect: result.isCorrect,
      message: result.message || (result.isCorrect ? "That's a wrap! Correct." : "Not quite the right flick."),
    };

  } catch (error) {
    console.error("Gemini check error:", error);
    // Fallback strict check
    const isCorrect = targetTitle.toLowerCase().includes(userGuess.toLowerCase());
    return {
      isCorrect,
      message: isCorrect ? "You got it!" : "Not quite.",
    };
  }
};

/**
 * Generates a helpful but cryptic hint about the movie.
 */
export const generateHint = async (targetTitle: string, difficulty: 'easy' | 'hard' = 'hard'): Promise<string> => {
  if (!apiKey) return "No API Key - Hints unavailable.";

  try {
    const prompt = `
      Generate a short, single-sentence hint for the movie: "${targetTitle}".
      Difficulty: ${difficulty}.
      
      - If Hard: Mention a specific prop, a quote (without saying who said it), or a minor character. Do NOT name the actors or the movie.
      - If Easy: Mention the lead actor or a very famous scene. Do NOT name the movie.
      
      Output only the hint text.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    return response.text || "Could not generate a hint.";
  } catch (error) {
    console.error("Gemini hint error:", error);
    return "This movie is a classic.";
  }
};