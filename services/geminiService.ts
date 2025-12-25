
import { GoogleGenAI, Type } from "@google/genai";
import { FileMetadata, ActivityLog } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeSecurityHealth(files: FileMetadata[], logs: ActivityLog[]) {
  const prompt = `
    Analyze the security health of this cloud storage system.
    Files: ${JSON.stringify(files.slice(0, 10))}
    Recent Activity Logs: ${JSON.stringify(logs.slice(0, 20))}
    
    Provide a security risk score (0-100), identify potential threats (e.g., unusual deletion patterns, unauthorized sharing attempts), 
    and suggest 3 optimization tips for storage management.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            threats: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["riskScore", "summary", "threats", "recommendations"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return null;
  }
}
