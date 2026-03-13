import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

export const DESIGN_MODELS = {
  RESEARCH_DEEP: 'gemini-3.1-flash-image-preview',
  RESEARCH_BASIC: 'gemini-3-flash-preview',
  GENERATE_DEEP: 'gemini-3.1-flash-image-preview',
  GENERATE_BASIC: 'gemini-2.5-flash-image',
  ANALYZE: 'gemini-3-flash-preview'
};

const getAI = () => {
  // Prioritize API_KEY (selected via dialog) over GEMINI_API_KEY (default)
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY || "";
  return new GoogleGenAI({ apiKey });
};

export interface DesignResult {
  id: string;
  url: string;
  prompt: string;
  style: string;
  timestamp: number;
}

export interface SearchInsight {
  title: string;
  uri: string;
  imageUri?: string;
}

export async function researchIdea(
  idea: string, 
  isDeep: boolean = true
): Promise<{ analysis: string; insights: SearchInsight[] }> {
  const ai = getAI();
  
  const response = await ai.models.generateContent({
    model: isDeep ? DESIGN_MODELS.RESEARCH_DEEP : DESIGN_MODELS.RESEARCH_BASIC,
    contents: `You are a world-class professional design master. 
    Research the following creative idea: "${idea}". 
    Search for visual inspiration and current trends on professional design platforms like Pinterest, Huaban (花瓣网), Behance, and Dribbble.
    
    Provide:
    1. A deep professional design analysis (composition, color theory, emotional impact).
    2. Extraction of high-end visual elements and trends.
    3. Specific suggestions for layout, typography, and lighting to make this a masterpiece.
    
    Be authoritative and creative.`,
    config: {
      tools: [{ 
        googleSearch: {
          searchTypes: isDeep ? {
            webSearch: {},
            imageSearch: {},
          } : {
            webSearch: {},
          }
        } 
      }]
    }
  });

  const insights: SearchInsight[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  
  if (chunks) {
    chunks.forEach((chunk: any) => {
      if (chunk.web) {
        // Try to extract image information if available in the chunk
        // The structure can vary, but often imageSearch results are included in web chunks
        // or as separate chunks with image metadata.
        insights.push({
          title: chunk.web.title || "Design Inspiration",
          uri: chunk.web.uri,
          imageUri: chunk.web.imageUri || chunk.web.thumbnailUri || (chunk.web.uri.match(/\.(jpeg|jpg|gif|png)$/) ? chunk.web.uri : undefined)
        });
      }
    });
  }

  // If the model explicitly mentions images or if they are in the parts
  // We can also check candidates[0].content.parts for any image parts returned by search
  
  return {
    analysis: response.text || "No analysis generated.",
    insights: insights,
  };
}

export async function analyzeStyleFromImages(images: string[]): Promise<string> {
  if (images.length === 0) return "modern";

  const ai = getAI();
  
  const parts: any[] = [
    { text: "Analyze the visual style of these reference images. Choose the most matching style from this list: modern, 3d, brutalist, futuristic, organic, glassmorphism, bento, claymorphism, gradient, neobrutalism. Return ONLY the style ID." }
  ];
  
  for (const base64 of images) {
    const [mime, data] = base64.split(';base64,');
    parts.push({
      inlineData: {
        mimeType: mime.split(':')[1],
        data: data
      }
    });
  }

  const response = await ai.models.generateContent({
    model: DESIGN_MODELS.ANALYZE,
    contents: { parts },
  });

  return response.text?.trim().toLowerCase() || "modern";
}

export async function extractStylePrompt(images: string[]): Promise<string> {
  if (images.length === 0) return "";

  const ai = getAI();
  
  const parts: any[] = [
    { text: "Analyze the visual style of these reference images in detail. Describe the lighting, color palette, composition, artistic medium, and overall mood. Provide a concise but highly descriptive design prompt (max 50 words) that captures this exact aesthetic." }
  ];
  
  for (const base64 of images) {
    const [mime, data] = base64.split(';base64,');
    parts.push({
      inlineData: {
        mimeType: mime.split(':')[1],
        data: data
      }
    });
  }

  const response = await ai.models.generateContent({
    model: DESIGN_MODELS.ANALYZE,
    contents: { parts },
  });

  return response.text?.trim() || "";
}

export async function generateDesign(
  prompt: string, 
  images: string[], 
  aspectRatio: string = "1:1",
  isDeep: boolean = true
): Promise<string[]> {
  const ai = getAI();
  
  const parts: any[] = [{ text: prompt }];
  
  for (const base64 of images) {
    const [mime, data] = base64.split(';base64,');
    parts.push({
      inlineData: {
        mimeType: mime.split(':')[1],
        data: data
      }
    });
  }

  const response = await ai.models.generateContent({
    model: isDeep ? DESIGN_MODELS.GENERATE_DEEP : DESIGN_MODELS.GENERATE_BASIC,
    contents: { parts },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any,
        imageSize: "1K"
      }
    }
  });

  const generatedImages: string[] = [];
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      generatedImages.push(`data:image/png;base64,${part.inlineData.data}`);
    }
  }

  return generatedImages;
}
