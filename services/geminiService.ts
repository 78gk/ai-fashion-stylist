
import { GoogleGenAI, Type } from "@google/genai";
import { FashionAdvice } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fashionSchema = {
    type: Type.OBJECT,
    properties: {
        outfitCombinations: {
            type: Type.ARRAY,
            description: "A list of 3-5 creative and stylish outfit combinations based on the clothes in the image. Each combination should be a descriptive sentence.",
            items: { type: Type.STRING }
        },
        shoppingSuggestions: {
            type: Type.ARRAY,
            description: "A list of 3-5 new items to buy that would complement the existing wardrobe. Provide the item name and a brief reason why it's a good addition.",
            items: {
                type: Type.OBJECT,
                properties: {
                    item: {
                        type: Type.STRING,
                        description: "The name of the suggested item (e.g., 'Classic White Sneakers')."
                    },
                    reason: {
                        type: Type.STRING,
                        description: "A brief, compelling reason why this item would be a good addition to the wardrobe."
                    }
                },
                required: ["item", "reason"],
            }
        }
    },
    required: ["outfitCombinations", "shoppingSuggestions"],
};

export async function getFashionAdvice(imageBase64: string, mimeType: string): Promise<FashionAdvice> {
    try {
        const imagePart = {
            inlineData: {
                data: imageBase64,
                mimeType: mimeType,
            },
        };

        const textPart = {
            text: "You are an expert fashion stylist. Analyze the clothing items in this image. Based on what you see, provide creative outfit combinations and suggest new items to purchase to enhance the wardrobe. Ensure your response is helpful, positive, and inspiring."
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: fashionSchema,
                temperature: 0.7,
                topP: 0.9,
            },
        });

        const jsonText = response.text.trim();
        const parsedResponse = JSON.parse(jsonText);
        
        // Basic validation to ensure the response matches the expected structure
        if (!parsedResponse.outfitCombinations || !parsedResponse.shoppingSuggestions) {
            throw new Error("Invalid response format from AI model.");
        }
        
        return parsedResponse as FashionAdvice;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get fashion advice from the AI. The model may be busy or the image could not be processed. Please try again.");
    }
}
