
import { GoogleGenAI, Type } from "@google/genai";
import { SystemLog } from "../types";

// Assume process.env.API_KEY is configured in the environment
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. Voucher generation will be mocked.");
}

const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

const generateMockVoucher = (amount: number): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MOCK-${result}-${amount}`;
};

export const generateVoucherCode = async (theme: string, amount: number): Promise<string> => {
  if (!ai) {
    return generateMockVoucher(amount);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a unique, memorable, 8-12 character alphanumeric voucher code. Theme: "${theme}". Amount: ${amount} coins.`,
      config: {
        systemInstruction: "You are a creative code generator for a gaming tournament platform. Codes must be exciting, uppercase, and contain no spaces or special characters except hyphens. Example Format: THEME-XXXX-YYYY.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            voucherCode: {
              type: Type.STRING,
              description: "The generated voucher code, uppercase, alphanumeric with hyphens only."
            }
          },
          required: ["voucherCode"]
        },
        temperature: 0.9,
      }
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    
    if (result && result.voucherCode) {
      return result.voucherCode.replace(/[^A-Z0-9-]/g, '').toUpperCase();
    } else {
      throw new Error("Invalid response structure from Gemini API.");
    }

  } catch (error) {
    console.error("Error generating voucher code with Gemini API:", error);
    // Fallback to mock generator in case of API error
    return generateMockVoucher(amount);
  }
};

export const summarizeLogs = async (logs: SystemLog[]): Promise<string> => {
    if (!ai) {
        return "Gemini API not available for summarization.";
    }

    const logMessages = logs.map(log => `${new Date(log.timestamp).toISOString()}: ${log.message}`).join('\n');

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Summarize the following system logs for a quick overview. Focus on critical events like manual coin adjustments, errors, and prize distributions.\n\nLogs:\n${logMessages}`,
        });
        return response.text;
    } catch (error) {
        console.error("Error summarizing logs with Gemini:", error);
        return "Could not summarize logs due to an API error.";
    }
};