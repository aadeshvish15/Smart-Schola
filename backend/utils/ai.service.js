import { GoogleGenerativeAI } from "@google/generative-ai";

let genAI = null;

export const getGeminiModel = () => {
  if (!genAI) {
    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) {
      console.error("❌ GEMINI_API_KEY NOT FOUND in process.env at runtime!");
    } else {
      console.log(
        `✅ GEMINI_API_KEY loaded successfully (length: ${API_KEY.length})`,
      );
    }
    genAI = new GoogleGenerativeAI(API_KEY);
  }
  // Use gemini-3-flash-preview (available via v1beta API)
  return genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
};

export const generateContent = async (prompt) => {
  try {
    const model = getGeminiModel();
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API Error details:", error);
    if (error.message.includes("API key not valid")) {
      throw new Error(
        "Google rejected the API key. Please double check your GEMINI_API_KEY in .env",
      );
    }
    throw new Error(`AI Service Error: ${error.message}`);
  }
};

export const generateFlashcardsWithAI = async (text, count = 10) => {
  const prompt = `Based on the following text, generate ${count} flashcards for studying. 
Each flashcard should have a clear question (front) and answer (back).

Text: ${text.substring(0, 15000)}

Return the response as a JSON array with this exact format:
[
  {
    "front": "Question here",
    "back": "Answer here"
  }
]

Only return the JSON array, no other text.`;

  try {
    const response = await generateContent(prompt);
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error("Invalid response format from AI");
  } catch (error) {
    console.error("Flashcard generation error:", error);
    throw new Error("Failed to generate flashcards");
  }
};

export const generateQuizWithAI = async (text, count = 5) => {
  const prompt = `Based on the following text, generate a quiz with ${count} multiple-choice questions.
Each question should have 4 options and one correct answer.

Text: ${text.substring(0, 15000)}

Return the response as a JSON array with this exact format:
[
  {
    "questionText": "Question here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Why this answer is correct"
  }
]

The correctAnswer should be the index (0-3) of the correct option.
Only return the JSON array, no other text.`;

  try {
    const response = await generateContent(prompt);
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error("Invalid response format from AI");
  } catch (error) {
    console.error("Quiz generation error:", error);
    throw new Error("Failed to generate quiz");
  }
};

export const generateSummaryWithAI = async (text) => {
  const prompt = `Summarize the following text into key points and main concepts for studying.
Make it concise but comprehensive.

Text: ${text.substring(0, 15000)}

Provide the summary in a well-structured format with bullet points.`;

  try {
    return await generateContent(prompt);
  } catch (error) {
    console.error("Summary generation error:", error);
    throw new Error("Failed to generate summary");
  }
};

export const explainConceptWithAI = async (text, concept) => {
  const prompt = `Based on the following text, explain the concept "${concept}" in detail.
Use examples if possible and make it easy to understand.

Text: ${text.substring(0, 15000)}

Concept to explain: ${concept}

Provide a clear, educational explanation.`;

  try {
    return await generateContent(prompt);
  } catch (error) {
    console.error("Concept explanation error:", error);
    throw new Error("Failed to explain concept");
  }
};

export const chatWithDocument = async (text, message, chatHistory = []) => {
  const prompt = `You are a helpful learning assistant. Answer questions based on the following document.

Document: ${text.substring(0, 15000)}

${chatHistory.length > 0 ? "Previous conversation:\n" + chatHistory.map((m) => `${m.role}: ${m.content}`).join("\n") + "\n" : ""}

User question: ${message}

Provide a helpful, accurate answer based on the document content.`;

  try {
    return await generateContent(prompt);
  } catch (error) {
    console.error("Chat error:", error);
    throw new Error("Failed to process chat message");
  }
};
