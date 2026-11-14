import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Service } from '../../types';
import { Search, Layers, ArrowRight, CheckCircle2, Star } from 'lucide-react';

export const ServicesDirectory: React.FC = () => {
  const { services, setSelectedService, openBuyModal, pinnedFavorites, togglePinFavorite } = useApp();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = ['All', 'Pinned', 'Messaging', 'Social', 'Tech & Cloud', 'Crypto & Finance', 'Shopping', 'Entertainment', 'Other'];

  const filtered = services.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      category === 'All'
        ? true
        : category === 'Pinned'
        ? pinnedFavorites.includes(s.id)
        : s.category === category;
    return matchesSearch && matchesCategory;
  });

  const handleSelectService = (service: Service) => {
    setSelectedService(service);
    openBuyModal(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
            <Layers className="w-4 h-4" />
            <span>Dedicated Non-VoIP Numbers</span>
            <span className="text-slate-600">·</span>
            <span>1,500+ Platforms</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Supported Verification Services
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Guaranteed OTP delivery for messaging, social networks, fintech exchanges, and cloud platforms.
          </p>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-2">
          <span>Sub-3s Delivery</span>
          <span>·</span>
          <span>100% Auto-Refund if no SMS</span>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search WhatsApp, Telegram, Facebook, Google..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`py-1.5 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                category === c
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {c === 'Pinned' ? `Pinned (${pinnedFavorites.length})` : c}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((service) => {
          const isPinned = pinnedFavorites.includes(service.id);
          return (
            <div
              key={service.id}
              onClick={() => handleSelectService(service)}
              className="p-5 bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl cursor-pointer transition-all flex flex-col justify-between group shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform font-bold text-sm">
                    {service.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {service.successRate}%
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePinFavorite(service.id);
                      }}
                      className={`p-1 rounded-lg transition-colors ${
                        isPinned ? 'text-amber-400 bg-amber-500/10' : 'text-slate-500 hover:text-slate-300'
                      }`}
                      title={isPinned ? 'Unpin favorite' : 'Pin favorite'}
                    >
                      <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-amber-400' : ''}`} />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {service.name}
                  </h3>
                  <span className="text-[11px] text-slate-500 block">{service.category}</span>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Multiplier</span>
                  <span className="text-xs font-bold font-mono text-slate-300">
                    {service.priceMultiplier}x base
                  </span>
                </div>

                <div className="flex items-center gap-1 text-xs font-semibold text-indigo-400 group-hover:text-indigo-300 transition-colors">
                  <span>Get Number</span>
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
