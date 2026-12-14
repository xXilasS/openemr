import React from 'react';

export const WolfAppBrandCard: React.FC = () => {
  return (
    <div className="bg-white/80 backdrop-blur-md border border-wolf-200 p-8 rounded-2xl shadow-xl max-w-md animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 bg-wolf-600 rounded-lg flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-wolf-200">
          W
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">WolfApp</h2>
          <p className="text-wolf-600 font-medium text-sm">Modernized Healthcare</p>
        </div>
      </div>
      <p className="text-slate-600 leading-relaxed mb-6">
        Experience the future of medical practice management. Secure, efficient, and beautifully designed for the modern clinician.
      </p>
      <div className="flex gap-2">
        <span className="px-3 py-1 bg-wolf-50 text-wolf-700 text-xs font-semibold rounded-full border border-wolf-100">Vite Powered</span>
        <span className="px-3 py-1 bg-wolf-50 text-wolf-700 text-xs font-semibold rounded-full border border-wolf-100">React Island</span>
      </div>
    </div>
  );
};
