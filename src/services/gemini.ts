import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateProductDescription(productName: string, category: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a professional, engaging, and SEO-friendly product description for a product named "${productName}" in the "${category}" category. Include key features and a call to action.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate description.";
  }
}

export async function getShoppingAssistantResponse(query: string, products: any[]) {
  try {
    const productContext = products.map(p => `${p.name} ($${p.price})`).join(", ");
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a helpful shopping assistant for LuxeCommerce. 
      Available products: ${productContext}.
      User query: ${query}
      Provide a concise, helpful recommendation based on the available products.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm sorry, I'm having trouble helping right now.";
  }
}
