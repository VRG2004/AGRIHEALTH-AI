
import React, { useState, useEffect, useRef } from 'react';
import { DiagnosisResult, TargetLanguage } from '../types';
import { AlertTriangle, Bug, Droplet, Pill, ShoppingCart, Volume2, StopCircle, Sprout, Globe, ClipboardList, Loader2 } from 'lucide-react';

interface DiagnosisViewProps {
  result: DiagnosisResult;
  onFindShops: (medicine: string) => void;
  language: TargetLanguage;
  onLanguageChange: (lang: TargetLanguage) => void;
  isAudioLoading?: boolean;
}

const UI_LABELS: Record<string, any> = {
  [TargetLanguage.ENGLISH]: { 
    treatment: "Recommended Treatment", 
    medicine: "Prescribed Medicine", 
    usage: "Usage Directions",
    prevention: "Preventive Measures", 
    summary: "Regional Summary", 
    shop: "View Online Stores", 
    confidence: "Confidence",
    crop_report: "Crop Report",
    livestock_report: "Livestock Report",
    listen: "Listen to Full Report",
    loading_audio: "Preparing Audio...",
    stop: "Stop Audio",
    no_issue: "No significant agricultural issue detected.",
    change_lang: "Change Language"
  },
  [TargetLanguage.HINDI]: { 
    treatment: "अनुशंसित उपचार", 
    medicine: "निर्धारित दवा", 
    usage: "उपयोग करने की विधि",
    prevention: "निवारक उपाय", 
    summary: "सारांश", 
    shop: "ऑनलाइन स्टोर देखें", 
    confidence: "विश्वास",
    crop_report: "फसल रिपोर्ट",
    livestock_report: "पशुधन रिपोर्ट",
    listen: "पूरी रिपोर्ट सुनें",
    loading_audio: "ऑडियो तैयार हो रहा है...",
    stop: "ऑडियो रोकें",
    no_issue: "कोई महत्वपूर्ण कृषि समस्या नहीं पाई गई।",
    change_lang: "भाषा बदलें"
  },
  [TargetLanguage.TAMIL]: { 
    treatment: "சிகிச்சை முறைகள்", 
    medicine: "பரிந்துரைக்கப்பட்ட மருந்து", 
    usage: "பயன்படுத்தும் முறை",
    prevention: "தடுப்பு நடவடிக்கைகள்", 
    summary: "சுருக்கம்", 
    shop: "ஆன்லைன் கடைகளைப் பார்க்கவும்", 
    confidence: "நம்பிக்கை",
    crop_report: "பயிர் அறிக்கை",
    livestock_report: "கால்நடை அறிக்கை",
    listen: "முழு அறிக்கையையும் கேளுங்கள்",
    loading_audio: "ஆடியோ தயாராகிறது...",
    stop: "நிறுத்து",
    no_issue: "வேளாண்மை சார்ந்த பிரச்சனை கண்டறியப்படவில்லை.",
    change_lang: "மொழியை மாற்றவும்"
  },
  [TargetLanguage.TELUGU]: { 
    treatment: "సిఫార్సు చేయబడిన చికిత్స", 
    medicine: "సూచించిన మందులు", 
    usage: "వాడే విధానం",
    prevention: "నివారణ చర్యలు", 
    summary: "సారాంశం", 
    shop: "ఆన్‌లైన్ స్టోర్లను చూడండి", 
    confidence: "నమ్మకం",
    crop_report: "పంట నివేదిక",
    livestock_report: "పశువుల నివేదిక",
    listen: "పూర్తి నివేదికను వినండి",
    loading_audio: "ఆడియో తయారవుతోంది...",
    stop: "ఆపు",
    no_issue: "ముఖ్యమైన వ్యవసాయ సమస్య కనుగొనబడలేదు.",
    change_lang: "భాషను మార్చండి"
  },
  [TargetLanguage.KANNADA]: { 
    treatment: "ಶಿಫಾರಸು ಮಾಡಿದ ಚಿಕಿತ್ಸೆ", 
    medicine: "ಔಷಧ", 
    usage: "ಬಳಸುವ ವಿಧಾನ",
    prevention: "ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳು", 
    summary: "ಸಾರಾಂಶ", 
    shop: "ಆನ್‌ಲೈನ್ ಅಂಗಡಿಗಳನ್ನು ವೀಕ್ಷಿಸಿ", 
    confidence: "ವಿಶ್ವಾಸ",
    crop_report: "ಬೆಳೆ ವರದಿ",
    livestock_report: "ಜಾನುವಾರು ವರದಿ",
    listen: "ಪೂರ್ಣ ವರದಿಯನ್ನು ಆಲಿಸಿ",
    loading_audio: "ಆಡಿಯೋ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...",
    stop: "ನಿಲ್ಲಿಸು",
    no_issue: "ಯಾವುದೇ ಪ್ರಮುಖ ಕೃಷಿ ಸಮಸ್ಯೆ ಕಂಡುಬಂದಿಲ್ಲ.",
    change_lang: "ಭಾಷೆ ಬದಲಿಸಿ"
  },
  [TargetLanguage.MALAYALAM]: { 
    treatment: "ചികിത്സാ രീതികൾ", 
    medicine: "മരുന്ന്", 
    usage: "ഉപയോഗിക്കേണ്ട വിധം",
    prevention: "പ്രതിരോധ മാർഗ്ഗങ്ങൾ", 
    summary: "സംഗ്രഹം", 
    shop: "ഓൺലൈൻ സ്റ്റോറുകൾ കാണുക", 
    confidence: "വിശ്വാസ്യത",
    crop_report: "വിള റിപ്പോർട്ട്",
    livestock_report: "കന്നുകാലി റിപ്പോർട്ട്",
    listen: "പൂർണ്ണ റിപ്പോർട്ട് കേൾക്കുക",
    loading_audio: "ഓഡിയോ തയ്യാറാകുന്നു...",
    stop: "നിർത്തുക",
    no_issue: "കാര്യമായ കാർഷിക പ്രശ്നങ്ങൾ കണ്ടെത്തിയില്ല.",
    change_lang: "ഭാഷ മാറ്റുക"
  },
  [TargetLanguage.MARATHI]: { 
    treatment: "शिफारस केलेले उपचार", 
    medicine: "औषध", 
    usage: "वापरण्याची पद्धत",
    prevention: "प्रतिबंधात्मक उपाय", 
    summary: "सारांश", 
    shop: "ऑनलाइन स्टोअर्स पहा", 
    confidence: "आत्मविश्वास",
    crop_report: "पीक अहवाल",
    livestock_report: "पशुधन अहवाल",
    listen: "संपूर्ण अहवाल ऐका",
    loading_audio: "ऑडिओ तयार होत आहे...",
    stop: "थांबा",
    no_issue: "कोणतीही महत्त्वाची कृषी समस्या आढळली नाही.",
    change_lang: "भाषा बदला"
  },
  [TargetLanguage.TULU]: { 
    treatment: "ಚಿಕಿತ್ಸೆ (Treatment)", 
    medicine: "ಮರ್ದ್ (Medicine)", 
    usage: "ಗಲಸುನ ರೀತಿ",
    prevention: "ಜಾಗ್ರತೆ ಕ್ರಮ (Prevention)", 
    summary: "ಸಾರಾಂಶ (Summary)", 
    shop: "ಆನ್‌ಲೈನ್ ಅಂಗಡಿ ತೂಲೆ", 
    confidence: "ನಂಬಿಕೆ",
    crop_report: "ಬೆಳೆ ವರದಿ",
    livestock_report: "ಪ್ರಾಣಿ ವರದಿ",
    listen: "ಇಡೀ ವರದಿನ್ ಕೇನ್ಲೆ (Listen Full)",
    loading_audio: "ಆಡಿಯೋ ತಯಾರಾಪುಂಡು...",
    stop: "ಉಂತಾಲೆ (Stop)",
    no_issue: "ದಾಲಾ ತೊಂದರೆ ಇಜ್ಜಿ.",
    change_lang: "ಬಾಸೆ ಬದಲ್ಪುಲೆ"
  }
};

function decode(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const DiagnosisView: React.FC<DiagnosisViewProps> = ({ 
  result, 
  onFindShops, 
  language = TargetLanguage.ENGLISH, 
  onLanguageChange,
  isAudioLoading = false
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const labels = UI_LABELS[language] || UI_LABELS[TargetLanguage.ENGLISH];

  useEffect(() => {
    return () => stopAudio();
  }, [language, result]);

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      try { sourceNodeRef.current.stop(); } catch (e) {}
      sourceNodeRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsPlaying(false);
  };

  const playAudio = async () => {
    if (!result.audioData) return;

    try {
      if (isPlaying) {
        stopAudio();
        return;
      }

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass({ sampleRate: 24000 }); 
      audioContextRef.current = ctx;

      const pcmBytes = decode(result.audioData);
      const decodedBuffer = await decodeAudioData(pcmBytes, ctx, 24000, 1);

      const source = ctx.createBufferSource();
      source.buffer = decodedBuffer;
      source.connect(ctx.destination);
      
      source.onended = () => {
        setIsPlaying(false);
        sourceNodeRef.current = null;
      };

      source.start(0);
      sourceNodeRef.current = source;
      setIsPlaying(true);

    } catch (error) {
      console.error("Error playing audio:", error);
      setIsPlaying(false);
    }
  };

  if (!result.isAgricultureRelated) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg shadow-sm">
        <div className="flex items-center">
          <AlertTriangle className="h-8 w-8 text-red-500 mr-4" />
          <div>
            <h3 className="text-xl font-bold text-red-800">
              {labels.no_issue || "No significant agricultural issue detected."}
            </h3>
            <p className="text-red-700 mt-2">{result.description}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-agri-100">
        <div className="bg-agri-600 px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             {result.subjectType === 'CROP' ? (
               <Sprout className="h-8 w-8 text-white" />
             ) : (
               <Bug className="h-8 w-8 text-white" />
             )}
             <div>
                <h2 className="text-xl font-bold text-white leading-tight">
                  {result.issueTitle}
                </h2>
                <span className="text-agri-100 text-sm font-medium uppercase tracking-wider">
                  {result.subjectType === 'CROP' ? labels.crop_report : labels.livestock_report}
                </span>
             </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
             <div className="relative flex-grow md:flex-grow-0">
               <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                 <Globe className="h-4 w-4 text-agri-100" />
               </div>
               <select
                 value={language}
                 onChange={(e) => onLanguageChange(e.target.value as TargetLanguage)}
                 className="block w-full pl-8 pr-8 py-1.5 text-sm bg-agri-700 text-white border border-agri-500 rounded-lg focus:ring-2 focus:ring-white focus:outline-none appearance-none cursor-pointer"
               >
                 {Object.values(TargetLanguage).map((lang) => (
                   <option key={lang} value={lang} className="text-gray-900">{lang}</option>
                 ))}
               </select>
               <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                 <svg className="h-4 w-4 text-agri-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                 </svg>
               </div>
             </div>
          </div>
        </div>

        <div className="p-6">
           {/* Audio Button - Handles Loading State */}
           <div className="mb-6 flex justify-center">
              <button 
                 onClick={playAudio}
                 disabled={!result.audioData && !isPlaying}
                 className={`w-full md:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-full text-lg font-bold transition-all shadow-lg transform hover:scale-105
                   ${isPlaying 
                     ? 'bg-red-100 text-red-600 border-2 border-red-500 animate-pulse' 
                     : isAudioLoading
                       ? 'bg-gray-100 text-gray-500 border-2 border-gray-200 cursor-wait'
                       : 'bg-gradient-to-r from-agri-600 to-agri-500 text-white border-2 border-agri-400'
                   }`}
              >
                 {isPlaying ? (
                   <><StopCircle className="h-8 w-8" /> {labels.stop}</>
                 ) : isAudioLoading ? (
                   <><Loader2 className="h-8 w-8 animate-spin" /> {labels.loading_audio}</>
                 ) : (
                   <><Volume2 className="h-8 w-8" /> {labels.listen}</>
                 )}
              </button>
           </div>

           <div className="prose max-w-none text-gray-700 mb-6">
             <p className="text-lg leading-relaxed">{result.description}</p>
           </div>
           
           <div className="bg-blue-50 rounded-lg p-5 border border-blue-100 mb-6">
              <div className="flex justify-between items-start mb-2">
                 <h4 className="font-bold text-blue-800 flex items-center gap-2">
                   <AlertTriangle className="h-4 w-4" /> {labels.summary}
                 </h4>
              </div>
              <p className="text-blue-900 italic text-sm md:text-base">"{result.translatedSummary}"</p>
           </div>

           <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-50 rounded-xl p-5 border border-green-100">
                <h3 className="text-lg font-bold text-green-800 mb-3 flex items-center gap-2">
                  <Droplet className="h-5 w-5" /> {labels.treatment}
                </h3>
                <ul className="space-y-2">
                  {result.treatments.map((step, idx) => (
                    <li key={idx} className="flex items-start text-green-900">
                      <span className="bg-green-200 text-green-800 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mr-2 mt-0.5 shrink-0">{idx + 1}</span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-amber-50 rounded-xl p-5 border border-amber-100">
                <h3 className="text-lg font-bold text-amber-800 mb-3 flex items-center gap-2">
                  <ShieldCheckIcon className="h-5 w-5" /> {labels.prevention}
                </h3>
                <ul className="space-y-2">
                  {result.preventiveMeasures.map((measure, idx) => (
                    <li key={idx} className="flex items-start text-amber-900">
                      <span className="text-amber-500 mr-2">•</span>
                      {measure}
                    </li>
                  ))}
                </ul>
              </div>
           </div>

           <div className="mt-6 border-t border-gray-100 pt-6">
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                    <div>
                        <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-1">{labels.medicine}</h4>
                        <div className="flex items-center gap-2">
                          <Pill className="h-6 w-6 text-purple-600" />
                          <span className="text-2xl font-bold text-gray-900">{result.recommendedMedicine}</span>
                        </div>
                    </div>
                     <button 
                       onClick={() => onFindShops(result.recommendedMedicine)}
                       className="w-full md:w-auto flex items-center justify-center gap-2 bg-purple-600 text-white px-5 py-3 rounded-lg font-bold shadow-md hover:bg-purple-700 transition-colors"
                     >
                       <ShoppingCart className="h-5 w-5" />
                       {labels.shop}
                     </button>
                 </div>

                 {result.medicineInstructions && result.medicineInstructions.length > 0 && (
                   <div className="mt-4 bg-white p-4 rounded-lg border border-purple-100">
                      <h5 className="font-bold text-purple-800 mb-2 flex items-center gap-2">
                         <ClipboardList className="h-4 w-4" /> {labels.usage}
                      </h5>
                      <ul className="space-y-2">
                        {result.medicineInstructions.map((instruction, idx) => (
                          <li key={idx} className="flex items-start text-gray-700 text-sm">
                            <span className="bg-purple-100 text-purple-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mr-2 mt-0.5 shrink-0">{idx + 1}</span>
                            {instruction}
                          </li>
                        ))}
                      </ul>
                   </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const ShieldCheckIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
);

export default DiagnosisView;
