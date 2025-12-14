import { GoogleGenAI } from "@google/genai";
import { Resolution } from "../types";

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(",")[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const generateImageWithGemini = async (
  imageFile: File | null,
  outfitImage: File | null,
  accessoryImage: File | null,
  prompt: string,
  resolution: Resolution
): Promise<string> => {
  let modelName = 'gemini-2.5-flash-image'; // Default: Nano Banana
  let imageConfig: any = {
    aspectRatio: "1:1",
  };

  // Logic to switch models based on resolution requirements
  const isHighRes = resolution === Resolution.QHD_2K || resolution === Resolution.UHD_4K;

  if (isHighRes) {
    modelName = 'gemini-3-pro-image-preview';
    imageConfig = {
      ...imageConfig,
      imageSize: resolution === Resolution.UHD_4K ? "4K" : "2K",
    };

    // Check for API Key selection for paid models
    if (window.aistudio) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
        await window.aistudio.openSelectKey();
      }
    }
  }

  // Always re-initialize to ensure fresh key usage if updated via window.aistudio
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const parts: any[] = [];

  // Add text prompt
  parts.push({ text: prompt });

  // Add main image if provided
  if (imageFile) {
    const base64Data = await blobToBase64(imageFile);
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: imageFile.type,
      },
    });
  }

  // Add outfit image if provided
  if (outfitImage) {
    const base64Data = await blobToBase64(outfitImage);
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: outfitImage.type,
      },
    });
  }

  // Add accessory image if provided
  if (accessoryImage) {
    const base64Data = await blobToBase64(accessoryImage);
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: accessoryImage.type,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: isHighRes ? imageConfig : undefined, // Only pass size config to Pro model
      },
    });

    // Parse response for image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};