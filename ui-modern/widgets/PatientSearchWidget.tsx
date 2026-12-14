import React, { useState, useEffect, useRef } from 'react';
import { Typography } from '../components/core';

interface SearchResult {
  patientId: string;
  displayName: string;
  displayId: string;
  dob: string;
  sex: string;
  action: {
    type: string;
    target: string;
  };
}

const PatientSearchWidget: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length >= 3) {
        setLoading(true);
        try {
          // This endpoint will be handled by a new PHP controller or existing bridge
          // For now, we'll assume a standard fetch to a bridge endpoint
          // Include site for session identification
          const site = (window as any).WOLFAPP_INITIAL_DATA?.site || 'default';
          const response = await fetch(`/interface/main/tabs/main.php?wolfapp_action=search_patients&site=${site}&q=${encodeURIComponent(query)}`);
          const data = await response.json();
          setResults(data.results || []);
          setIsOpen(true);
        } catch (e) {
          console.error("WolfApp Search Error:", e);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleResultClick = (patient: SearchResult) => {
    if (patient.action.type === 'legacyNavigateTab') {
       const url = `/interface/patient_file/summary/demographics.php?pid=${patient.patientId}`;
       if (typeof (window as any).navigateTab === 'function') {
         (window as any).navigateTab(url, 'pat');
       } else {
         window.location.href = url;
       }
    }
    setIsOpen(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative wolfapp-modern">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-search'} text-wolfapp-blue-400 text-sm`} />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 3 && setIsOpen(true)}
          placeholder="Search patients..."
          className="block w-full pl-10 pr-3 py-1.5 border border-wolfapp-blue-200 rounded-wolf-md leading-5 bg-white placeholder-wolfapp-blue-300 focus:outline-none focus:ring-1 focus:ring-wolfapp-blue-500 focus:border-wolfapp-blue-500 sm:text-xs transition-all shadow-sm"
        />
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute z-50 mt-1 w-72 bg-white shadow-wolf-lg rounded-wolf-md py-1 border border-wolfapp-blue-100 max-h-60 overflow-y-auto">
          {results.map((result) => (
            <div
              key={result.patientId}
              onClick={() => handleResultClick(result)}
              className="px-4 py-2 hover:bg-wolfapp-blue-50 cursor-pointer transition-colors border-b border-wolfapp-blue-50 last:border-0"
            >
              <div className="flex justify-between items-start">
                <Typography variant="h4" weight="bold" className="text-wolfapp-blue-900 !text-xs truncate">
                  {result.displayName}
                </Typography>
                <Typography variant="caption" className="text-[10px] text-wolfapp-blue-400">
                  #{result.displayId}
                </Typography>
              </div>
              <Typography variant="caption" className="!text-[10px] text-wolfapp-blue-500">
                {result.dob} • {result.sex}
              </Typography>
            </div>
          ))}
        </div>
      )}

      {isOpen && results.length === 0 && !loading && query.length >= 3 && (
        <div className="absolute z-50 mt-1 w-72 bg-white shadow-wolf-lg rounded-wolf-md py-3 px-4 border border-wolfapp-blue-100 text-center">
          <Typography variant="caption" className="text-wolfapp-blue-400">
            No patients found for "{query}"
          </Typography>
        </div>
      )}
    </div>
  );
};

export default PatientSearchWidget;
