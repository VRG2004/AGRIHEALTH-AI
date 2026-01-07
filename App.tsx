
import React, { useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import ImageUploader from './components/ImageUploader';
import DiagnosisView from './components/DiagnosisView';
import ShopFinder from './components/ShopFinder';
import { diagnoseImage, generateSpeech } from './services/geminiService';
import { AppView, DiagnosisResult, TargetLanguage } from './types';
import { Leaf, ShieldCheck, ShoppingBag, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAudioLoading, setIsAudioLoading] = useState<boolean>(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [searchProduct, setSearchProduct] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<TargetLanguage>(TargetLanguage.HINDI);
  const [currentImageData, setCurrentImageData] = useState<{data: string, mimeType: string} | null>(null);

  // Helper to fetch audio in the background
  const fetchAudioBackground = useCallback(async (diagResult: DiagnosisResult, lang: TargetLanguage) => {
    setIsAudioLoading(true);
    try {
      const audioData = await generateSpeech(diagResult, lang);
      setDiagnosis(prev => prev ? { ...prev, audioData } : null);
    } catch (err) {
      console.warn("Failed to load background audio", err);
    } finally {
      setIsAudioLoading(false);
    }
  }, []);

  const handleAnalyze = async (base64Data: string, mimeType: string, language: TargetLanguage) => {
    setIsLoading(true);
    setSelectedLanguage(language);
    setCurrentImageData({ data: base64Data, mimeType });
    setDiagnosis(null); // Clear previous
    
    try {
      // Step 1: Get text results fast
      const result = await diagnoseImage(base64Data, mimeType, language);
      setDiagnosis(result);
      setCurrentView(AppView.RESULTS);
      setIsLoading(false); // Stop main loader as soon as text is ready

      // Step 2: Kick off audio generation in background
      if (result.isAgricultureRelated) {
        fetchAudioBackground(result, language);
      }
    } catch (error) {
      setIsLoading(false);
      alert("Failed to analyze image. Please try again.");
    }
  };

  const handleLanguageSwitch = async (newLanguage: TargetLanguage) => {
    if (!currentImageData) return;
    
    setIsLoading(true);
    setSelectedLanguage(newLanguage);
    
    try {
        const result = await diagnoseImage(currentImageData.data, currentImageData.mimeType, newLanguage);
        setDiagnosis(result);
        setIsLoading(false);
        
        // Background audio for new language
        if (result.isAgricultureRelated) {
          fetchAudioBackground(result, newLanguage);
        }
    } catch (error) {
        setIsLoading(false);
        console.error("Language switch failed:", error);
        alert("Failed to update language. Please check your connection.");
    }
  };

  const handleFindShops = (productName: string) => {
    setSearchProduct(productName);
    setCurrentView(AppView.SHOPS);
  };

  const renderHome = () => (
    <div className="relative overflow-hidden">
      <div className="bg-agri-50 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl tracking-tight font-extrabold text-agri-900 sm:text-5xl md:text-6xl">
            <span className="block xl:inline">AI-Powered Agriculture</span>{' '}
            <span className="block text-agri-600 xl:inline">& Livestock Care</span>
          </h1>
          <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
            Instant disease detection and expert treatment recommendations. Empowering farmers with technology.
          </p>
          <div className="mt-10 max-w-sm mx-auto sm:max-w-none sm:flex sm:justify-center">
            <button
              onClick={() => setCurrentView(AppView.DIAGNOSE)}
              className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-agri-600 hover:bg-agri-700 md:py-4 md:text-lg md:px-10 shadow-lg transition-transform transform hover:scale-105"
            >
              Start Diagnosis
            </button>
          </div>
        </div>
      </div>

      <div className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Leaf className="h-8 w-8 text-agri-600" />}
              title="Crop Disease Detection"
              desc="Upload photos of leaves or fruits to identify pests, diseases, and nutrient deficiencies instantly."
            />
            <FeatureCard 
              icon={<ShieldCheck className="h-8 w-8 text-agri-600" />}
              title="Smart Treatment Plans"
              desc="Get detailed step-by-step cure instructions and preventive measures in your regional language."
            />
            <FeatureCard 
              icon={<ShoppingBag className="h-8 w-8 text-agri-600" />}
              title="Online Platforms"
              desc="Directly access top online agricultural marketplaces to buy recommended medicines and supplies."
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar setView={setCurrentView} />

      <main>
        {currentView === AppView.HOME && renderHome()}
        
        {currentView === AppView.DIAGNOSE && (
          <div className="py-10 px-4">
             <div className="max-w-3xl mx-auto text-center mb-8">
               <h2 className="text-3xl font-bold text-gray-900">Diagnosis Center</h2>
               <p className="mt-2 text-gray-600">Upload a clear photo of the affected area (Leaf, Fruit, Wound, etc.)</p>
             </div>
             <ImageUploader onAnalyze={handleAnalyze} isLoading={isLoading} />
          </div>
        )}

        {currentView === AppView.RESULTS && (
          <div className="py-10 px-4">
             <button 
               onClick={() => setCurrentView(AppView.DIAGNOSE)}
               className="max-w-4xl mx-auto block mb-4 text-agri-600 hover:text-agri-800 font-medium"
             >
               &larr; Upload Another
             </button>
             
             {isLoading ? (
               <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-xl shadow-md border border-gray-100 p-8 max-w-4xl mx-auto">
                  <Loader2 className="h-16 w-16 text-agri-500 animate-spin mb-4" />
                  <h3 className="text-xl font-bold text-gray-800">Analyzing Health...</h3>
                  <p className="text-gray-500 text-center max-w-md mt-2">
                    Using advanced AI to identify issues and recommend cures.
                  </p>
               </div>
             ) : (
               diagnosis && (
                 <DiagnosisView 
                    result={diagnosis} 
                    onFindShops={handleFindShops} 
                    language={selectedLanguage}
                    onLanguageChange={handleLanguageSwitch}
                    isAudioLoading={isAudioLoading}
                 />
               )
             )}
          </div>
        )}

        {currentView === AppView.SHOPS && (
          <div className="py-10 px-4">
            <button 
               onClick={() => setCurrentView(AppView.RESULTS)}
               className="max-w-4xl mx-auto block mb-4 text-agri-600 hover:text-agri-800 font-medium"
             >
               &larr; Back to Diagnosis
             </button>
            <ShopFinder productName={searchProduct} />
          </div>
        )}
      </main>
      
      <footer className="bg-gray-800 text-gray-300 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>&copy; 2024 AgriHealth AI. Supporting farmers everywhere.</p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="bg-gray-50 p-6 rounded-lg border border-gray-100 hover:shadow-md transition-shadow">
    <div className="bg-white p-3 rounded-full w-fit shadow-sm mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600">{desc}</p>
  </div>
);

export default App;
