
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function suggestTaskPrioritization(tasks: string[]) {
  if (tasks.length === 0) return null;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Given the following nursing tasks: ${tasks.join(', ')}, provide a quick prioritization summary. Categorize them into Urgent, Routine, and Administrative. Keep it very brief for a busy nurse.`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}

export async function generateQuickTaskSuggestions() {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate 5 common clinical nursing tasks for a hospital ward.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });
    return JSON.parse(response.text) as string[];
  } catch (error) {
    return [];
  }
}
