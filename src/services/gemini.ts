import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export type PlantInfo = {
  name: string;
  scientificName: string;
  careInstructions: string;
  summary: string;
};

export const identifyPlant = async (base64Image: string, mimeType: string): Promise<PlantInfo> => {
  const model = "gemini-3.1-pro-preview";
  const prompt = `Identify this plant from the image. Provide the common name, scientific name, a short summary, and detailed care instructions (watering, light, soil, temperature, humidity). Return the response in a structured JSON format with keys: "name", "scientificName", "summary", "careInstructions" (markdown format for careInstructions).`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text);
};

export const getGeminiChat = (model: string = "gemini-3-flash-preview") => {
  return ai.chats.create({
    model,
    config: {
      systemInstruction: "You are FloraGuide, a friendly and expert botanist and gardening assistant. Your goal is to help users with plant identification, pest management, watering schedules, and general garden design. Be encouraging, precise with scientific details, but accessible to beginners."
    }
  });
};
