import React, { useRef, useState } from 'react';
import { Upload, Camera, X } from 'lucide-react';
import { TargetLanguage } from '../types';

interface ImageUploaderProps {
  onAnalyze: (image: string, mimeType: string, language: TargetLanguage) => void;
  isLoading: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onAnalyze, isLoading }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [selectedLanguage, setSelectedLanguage] = useState<TargetLanguage>(TargetLanguage.HINDI);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setPreview(result);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeClick = () => {
    if (preview) {
      // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = preview.split(',')[1];
      onAnalyze(base64Data, mimeType, selectedLanguage);
    }
  };

  const clearImage = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 max-w-2xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
        Upload Crop or Livestock Image
      </h2>
      
      {!preview ? (
        <div className="border-2 border-dashed border-agri-300 rounded-xl p-10 flex flex-col items-center justify-center bg-agri-50 transition-colors hover:bg-agri-100 cursor-pointer"
             onClick={() => fileInputRef.current?.click()}>
          <Upload className="h-12 w-12 text-agri-500 mb-4" />
          <p className="text-agri-800 font-medium">Click to upload or drag & drop</p>
          <p className="text-sm text-gray-500 mt-2">Supports JPG, PNG (Max 5MB)</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange}
          />
          <button className="mt-6 bg-white text-agri-600 px-4 py-2 rounded-full shadow-sm border border-agri-200 flex items-center gap-2 hover:bg-gray-50">
            <Camera className="h-4 w-4" /> Use Camera
          </button>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden shadow-sm border border-gray-200">
           <img src={preview} alt="Preview" className="w-full h-64 object-cover" />
           <button 
             onClick={clearImage}
             className="absolute top-2 right-2 bg-white/90 p-2 rounded-full text-red-500 hover:text-red-700 shadow-md"
           >
             <X className="h-5 w-5" />
           </button>
        </div>
      )}

      <div className="mt-6 grid gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Language for Instructions
          </label>
          <select 
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value as TargetLanguage)}
            className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-agri-500 focus:border-agri-500 p-2 border"
          >
            {Object.values(TargetLanguage).map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleAnalyzeClick}
          disabled={!preview || isLoading}
          className={`w-full py-3 px-4 rounded-lg text-white font-bold text-lg shadow-md transition-all
            ${!preview || isLoading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-agri-600 hover:bg-agri-700 hover:shadow-lg transform hover:-translate-y-0.5'
            }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing Health...
            </span>
          ) : (
            "Diagnose & Get Recommendations"
          )}
        </button>
      </div>
    </div>
  );
};

export default ImageUploader;