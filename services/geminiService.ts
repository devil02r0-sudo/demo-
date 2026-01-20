
import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse } from "../types";

export const solveWithAI = async (
  prompt: string,
  image?: string
): Promise<AIResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const model = "gemini-3-pro-preview";
  
  const systemInstruction = `
    You are a high-level mathematical assistant. 
    Analyze the provided input (text or image).
    Solve the mathematical problem step-by-step.
    Provide the final answer clearly and a concise explanation.
    Format your response as valid JSON with "result" and "explanation" keys.
  `;

  const contents: any[] = [{ text: prompt }];
  
  if (image) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: image.split(',')[1] // remove data:image/jpeg;base64,
      }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts: contents },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          result: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ["result", "explanation"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as AIResponse;
};
