
import { GoogleGenAI, Modality } from "@google/genai";
import { DiagnosisResult, TargetLanguage } from '../types';

/**
 * Initializes the Gemini API client.
 */
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Diagnoses the image using Google Gemini 3 Flash model.
 * Optimized for speed by removing TTS from the main loop.
 */
export const diagnoseImage = async (
  base64Image: string,
  mimeType: string,
  language: TargetLanguage
): Promise<DiagnosisResult> => {
  
  try {
    const model = 'gemini-3-flash-preview';
    
    const response = await ai.models.generateContent({
      model: model,
      contents: { 
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          {
            text: `Analyze this agricultural image. If it's not crop/livestock related, set isAgricultureRelated: false. Otherwise, provide a full diagnosis translated entirely into ${language}.`
          }
        ] 
      },
      config: {
        systemInstruction: `You are an expert agricultural scientist. 
        Return ONLY valid JSON with this structure:
        {
          "isAgricultureRelated": boolean,
          "subjectType": "CROP" | "LIVESTOCK",
          "issueTitle": "string",
          "description": "string",
          "confidenceScore": number,
          "treatments": ["string"],
          "recommendedMedicine": "string",
          "medicineInstructions": ["string"],
          "preventiveMeasures": ["string"],
          "translatedSummary": "string"
        }`,
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text;
    if (!responseText) throw new Error("Empty response");

    const result: DiagnosisResult = JSON.parse(responseText);

    if (!result.isAgricultureRelated) {
        return {
            ...result,
            issueTitle: "Not Agriculture Related",
            description: "The uploaded image does not appear to be a crop or livestock.",
            confidenceScore: 0,
            treatments: [],
            recommendedMedicine: "",
            medicineInstructions: [],
            preventiveMeasures: [],
            translatedSummary: ""
        };
    }

    return result;
  } catch (error) {
    console.error("Diagnosis Error:", error);
    throw error;
  }
};

/**
 * Generates audio speech from text using Gemini TTS.
 * This is now a separate call to be triggered in the background.
 */
export const generateSpeech = async (result: DiagnosisResult, language: TargetLanguage): Promise<string> => {
  try {
    const script = `
      ${result.issueTitle}.
      ${result.description}
      ${language === TargetLanguage.ENGLISH ? 'Recommended Treatment' : 'Treatment'}: ${result.treatments.join('. ')}
      ${language === TargetLanguage.ENGLISH ? 'Medicine' : 'Medicine'}: ${result.recommendedMedicine}.
      ${language === TargetLanguage.ENGLISH ? 'Usage' : 'Usage'}: ${result.medicineInstructions ? result.medicineInstructions.join('. ') : ''}
      ${language === TargetLanguage.ENGLISH ? 'Prevention' : 'Prevention'}: ${result.preventiveMeasures.join('. ')}
    `.substring(0, 4000);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: script }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
  } catch (error) {
    console.error("TTS Generation Error:", error);
    return "";
  }
};
