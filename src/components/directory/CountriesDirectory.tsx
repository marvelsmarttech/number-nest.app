import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Country } from '../../types';
import { Search, Globe, ArrowRight, Star } from 'lucide-react';

export const CountriesDirectory: React.FC = () => {
  const { countries, setSelectedCountry, setIsBuyModalOpen, pinnedCountries, togglePinCountry } = useApp();

  const [search, setSearch] = useState('');
  const [continent, setContinent] = useState('All');

  const filtered = countries.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.dialCode.includes(search);
    const matchesContinent =
      continent === 'All'
        ? true
        : continent === 'Favorites'
        ? pinnedCountries.includes(c.code)
        : c.continent === continent;
    return matchesSearch && matchesContinent;
  });

  const handleSelectCountry = (country: Country) => {
    setSelectedCountry(country);
    setIsBuyModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-1">
            <Globe className="w-4 h-4" />
            <span>Global Coverage</span>
            <span className="text-slate-600">·</span>
            <span>180+ Sovereign Nations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Supported Countries & Available Stock
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Search carrier-grade mobile virtual numbers with live pricing, favorites, and instant activation.
          </p>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-2">
          <span>Direct Carrier Interconnects</span>
          <span>·</span>
          <span className="text-emerald-400">99.8% Success</span>
        </div>
      </div>

      {/* Search & Continent Filters */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by country name, code, or dial code (+1, +44)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['All', 'Favorites', 'Europe', 'Americas', 'Asia', 'Africa', 'Oceania'].map((c) => (
            <button
              key={c}
              onClick={() => setContinent(c)}
              className={`py-1.5 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                continent === c
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {c === 'Favorites' ? `Favorites (${pinnedCountries.length})` : c}
            </button>
          ))}
        </div>
      </div>

      {/* Countries Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((country) => {
          const isFav = pinnedCountries.includes(country.code);
          return (
            <div
              key={country.id}
              onClick={() => handleSelectCountry(country)}
              className="p-5 bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl cursor-pointer transition-all flex flex-col justify-between group shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{country.flag}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {country.dialCode}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePinCountry(country.code);
                      }}
                      className={`p-1 rounded-lg transition-colors ${
                        isFav ? 'text-amber-400 bg-amber-500/10' : 'text-slate-500 hover:text-slate-300'
                      }`}
                      title={isFav ? 'Unpin favorite country' : 'Pin favorite country'}
                    >
                      <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {country.name}
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono mt-0.5 tabular-nums">
                    {country.stockCount.toLocaleString()} available numbers
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Starting at</span>
                  <span className="text-sm font-black font-mono text-indigo-400 tabular-nums">
                    ${country.basePrice.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-1 text-xs font-semibold text-slate-400 group-hover:text-white transition-colors">
                  <span>Select</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
