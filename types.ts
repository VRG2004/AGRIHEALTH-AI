
export enum AppView {
  HOME = 'HOME',
  DIAGNOSE = 'DIAGNOSE',
  RESULTS = 'RESULTS',
  SHOPS = 'SHOPS'
}

export enum TargetLanguage {
  ENGLISH = 'English',
  HINDI = 'Hindi',
  TAMIL = 'Tamil',
  TELUGU = 'Telugu',
  KANNADA = 'Kannada',
  MALAYALAM = 'Malayalam',
  MARATHI = 'Marathi',
  TULU = 'Tulu'
}

export interface DiagnosisResult {
  isAgricultureRelated: boolean;
  subjectType: 'CROP' | 'LIVESTOCK' | 'OTHER';
  issueTitle: string;
  description: string;
  confidenceScore: number;
  treatments: string[];
  recommendedMedicine: string;
  medicineInstructions: string[];
  preventiveMeasures: string[];
  translatedSummary: string;
  audioData?: string; // Optional: Base64 encoded audio loaded in background
}
