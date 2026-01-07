
import React from 'react';
import { ExternalLink, Search } from 'lucide-react';

interface ShopFinderProps {
  productName: string;
}

const ShopFinder: React.FC<ShopFinderProps> = ({ productName }) => {
  
  const onlineStores = [
    { name: "BigHaat", url: `https://www.bighaat.com/search?q=${encodeURIComponent(productName)}`, color: "bg-green-600", desc: "India's Leading Agri Digital Platform" },
    { name: "Amazon India", url: `https://www.amazon.in/s?k=${encodeURIComponent(productName)}+agriculture`, color: "bg-yellow-500", desc: "Fast delivery & wide variety" },
    { name: "AgroStar", url: `https://www.agrostar.in/search?q=${encodeURIComponent(productName)}`, color: "bg-red-500", desc: "Helping Farmers Win" },
    { name: "Flipkart", url: `https://www.flipkart.com/search?q=${encodeURIComponent(productName)}`, color: "bg-blue-600", desc: "Great deals on supplies" },
  ];

  // Using Bing Search as an embedded fallback since most direct e-commerce sites block iframes via X-Frame-Options
  const iframeSrc = `https://www.bing.com/search?q=${encodeURIComponent(productName + " agriculture medicine buy online")}&igu=1`;

  return (
    <div className="max-w-6xl mx-auto mt-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Online Marketplace</h2>
        <p className="text-gray-500 text-sm">Compare prices and buy <span className="font-semibold text-gray-700">{productName}</span> from trusted platforms.</p>
      </div>

      <div className="animate-fade-in space-y-8">
        {/* Card Links */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {onlineStores.map((store, idx) => (
            <a 
              key={idx}
              href={store.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-all hover:-translate-y-1"
            >
              <div className={`w-12 h-12 rounded-full ${store.color} text-white flex items-center justify-center mb-3 text-lg font-bold shadow-sm group-hover:scale-110 transition-transform`}>
                 {store.name[0]}
              </div>
              <h3 className="font-bold text-gray-900 group-hover:text-agri-600 transition-colors">{store.name}</h3>
              <p className="text-xs text-gray-500 mt-1 mb-3">{store.desc}</p>
              <span className="text-sm font-medium text-blue-600 flex items-center gap-1">
                Shop Now <ExternalLink className="h-3 w-3" />
              </span>
            </a>
          ))}
        </div>

        {/* Embedded Shopping Search View */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 flex items-center gap-2">
             <div className="flex gap-1.5">
               <div className="w-3 h-3 rounded-full bg-red-400"></div>
               <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
               <div className="w-3 h-3 rounded-full bg-green-400"></div>
             </div>
             <div className="flex-1 ml-4 bg-white border border-gray-300 rounded-md px-3 py-1 text-xs text-gray-500 flex items-center gap-2">
               <Search className="h-3 w-3" />
               Searching for "{productName}"...
             </div>
          </div>
          <div className="relative w-full h-[600px] bg-gray-50">
             <iframe 
               src={iframeSrc} 
               title="Online Search Results"
               className="w-full h-full border-0"
               sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
             />
             <div className="absolute bottom-0 w-full bg-white/90 backdrop-blur-sm p-2 text-center text-xs text-gray-500 border-t border-gray-200">
               Viewing search results. Some sites may open in a new tab for security.
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopFinder;
