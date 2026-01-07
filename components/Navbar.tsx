import React from 'react';
import { Sprout, Menu } from 'lucide-react';
import { AppView } from '../types';

interface NavbarProps {
  setView: (view: AppView) => void;
}

const Navbar: React.FC<NavbarProps> = ({ setView }) => {
  return (
    <nav className="bg-agri-700 text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div 
            className="flex items-center cursor-pointer gap-2"
            onClick={() => setView(AppView.HOME)}
          >
            <Sprout className="h-8 w-8 text-agri-300" />
            <span className="font-bold text-xl tracking-tight">AgriHealth AI</span>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <button 
                onClick={() => setView(AppView.HOME)}
                className="hover:bg-agri-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Home
              </button>
              <button 
                onClick={() => setView(AppView.DIAGNOSE)}
                className="bg-agri-800 hover:bg-agri-900 px-3 py-2 rounded-md text-sm font-medium transition-colors shadow-sm"
              >
                Diagnose Now
              </button>
            </div>
          </div>
          <div className="md:hidden">
            <button className="p-2 rounded-md hover:bg-agri-600">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;