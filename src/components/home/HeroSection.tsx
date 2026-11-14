import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TRANSLATIONS } from '../../i18n/translations';
import { ArrowRight, ShieldCheck, Zap, Sparkles, Search, Star, Clock } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const {
    countries,
    services,
    openBuyModal,
    setCurrentView,
    setSelectedCountry,
    setSelectedService,
    setSelectedQuantity,
    user,
    language,
    activeCoupon,
    pinnedFavorites,
    recentlyUsedServiceIds,
  } = useApp();

  const [activeCountryId, setActiveCountryId] = useState<string>(countries[0]?.id || 'us');
  const [activeServiceId, setActiveServiceId] = useState<string>(services[0]?.id || 'whatsapp');
  const [quantity, setQuantity] = useState<number>(1);
  const [aiQuery, setAiQuery] = useState('');

  const t = TRANSLATIONS[language];

  const currentCountry = countries.find((c) => c.id === activeCountryId) || countries[0];
  const currentService = services.find((s) => s.id === activeServiceId) || services[0];
  const maxStock = Math.max(1, currentCountry.stockCount);
  const clampedQuantity = Math.min(Math.max(1, quantity), maxStock);

  let rawPrice = currentCountry.basePrice * currentService.priceMultiplier * clampedQuantity;
  if (activeCoupon) {
    rawPrice = rawPrice * (1 - activeCoupon.discountPercent / 100);
  }
  const calculatedPrice = rawPrice.toFixed(2);

  const handleInstantBuy = () => {
    setSelectedCountry(currentCountry);
    setSelectedService(currentService);
    setSelectedQuantity(clampedQuantity);
    openBuyModal(3, clampedQuantity);
  };

  // Smart AI Recommendation engine based on query
  const getAiRecommendations = () => {
    const q = aiQuery.trim().toLowerCase();
    if (!q) return [];
    const matchedService = services.find(
      (s) => s.name.toLowerCase().includes(q) || q.includes(s.id.toLowerCase()) || q.includes(s.name.toLowerCase().split(' ')[0])
    ) || services[0];

    const matchedCountries = countries.filter(
      (c) => c.name.toLowerCase().includes(q) || q.includes(c.code.toLowerCase()) || q.includes(c.continent.toLowerCase())
    );

    const pool = matchedCountries.length > 0 ? matchedCountries : [...countries];
    // If query mentions cheap/lowest, sort ascending by basePrice, else balance price & successRate
    const sorted = [...pool].sort((a, b) => {
      if (q.includes('cheap') || q.includes('low') || q.includes('best') || q.includes('أرخص') || q.includes('barato')) {
        return a.basePrice - b.basePrice;
      }
      return b.successRate - a.successRate;
    });

    return sorted.slice(0, 3).map((country) => ({
      country,
      service: matchedService,
      price: Number((country.basePrice * matchedService.priceMultiplier).toFixed(2)),
    }));
  };

  const aiRecommendations = getAiRecommendations();

  const quickPresets = [
    { countryId: 'us', serviceId: 'whatsapp', label: 'WhatsApp · US' },
    { countryId: 'gb', serviceId: 'facebook', label: 'Facebook · UK' },
    { countryId: 'de', serviceId: 'telegram', label: 'Telegram · Germany' },
    { countryId: 'in', serviceId: 'google', label: 'Google · India' },
    { countryId: 'br', serviceId: 'binance', label: 'Binance · Brazil' },
  ];

  const favoriteServices = services.filter((s) => pinnedFavorites.includes(s.id)).slice(0, 4);
  const recentServices = recentlyUsedServiceIds
    .map((id) => services.find((s) => s.id === id))
    .filter(Boolean);

  return (
    <section className="relative overflow-hidden pt-12 pb-20 border-b border-slate-800">
      {/* Background visual asset with measured scrim */}
      <div className="absolute inset-0 z-0 opacity-25 pointer-events-none">
        <img
          src="/src/assets/images/hero_network_mesh_1794490725291.jpg"
          alt="Global telecommunication network routing"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-950/80 to-slate-950"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Value Proposition & Smart Finder */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-400">
              <Zap className="w-3.5 h-3.5" />
              <span>{t.hero.kicker1}</span>
              <span className="text-slate-600">·</span>
              <span>{t.hero.kicker2}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white text-balance leading-[1.15]">
              {t.hero.headline}
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
              {t.hero.subheadline}
            </p>

            {/* Smart AI Route Finder Bar */}
            <div className="max-w-xl space-y-2">
              <div className="relative">
                <Sparkles className="w-4 h-4 text-indigo-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  placeholder={t.hero.smartFinderPlaceholder}
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-10 py-3 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-lg"
                />
                <Search className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
              </div>

              {aiRecommendations.length > 0 && (
                <div className="bg-slate-900/95 border border-indigo-500/30 rounded-xl p-3 space-y-2 shadow-xl">
                  <div className="flex items-center justify-between text-[11px] text-indigo-300 font-medium px-1">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Smart Route Recommendations
                    </span>
                    <button
                      type="button"
                      onClick={() => setAiQuery('')}
                      className="text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {aiRecommendations.map((rec) => (
                      <button
                        key={rec.country.id}
                        type="button"
                        onClick={() => {
                          setActiveCountryId(rec.country.id);
                          setActiveServiceId(rec.service.id);
                          setAiQuery('');
                        }}
                        className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-indigo-500 text-left transition-all"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span>{rec.country.flag} {rec.country.code}</span>
                          <span className="font-mono font-bold text-emerald-400 tabular-nums">${rec.price.toFixed(2)}</span>
                        </div>
                        <div className="text-[11px] text-slate-300 font-semibold mt-0.5 truncate">
                          {rec.service.name}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {rec.country.successRate}% delivery
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick preset selector buttons + Pinned Favorites & Recently Used */}
            <div className="pt-1 space-y-3">
              <div>
                <span className="text-xs text-slate-400 block mb-2 font-medium">Popular combinations:</span>
                <div className="flex flex-wrap gap-2">
                  {quickPresets.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setActiveCountryId(preset.countryId);
                        setActiveServiceId(preset.serviceId);
                      }}
                      className={`py-1.5 px-3 text-xs font-medium rounded-lg border transition-all ${
                        activeCountryId === preset.countryId && activeServiceId === preset.serviceId
                          ? 'bg-indigo-600/30 border-indigo-500 text-white'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {(favoriteServices.length > 0 || recentServices.length > 0) && (
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                  {favoriteServices.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Star className="w-3 h-3 text-amber-400" />
                      <span>Pinned:</span>
                      {favoriteServices.map((fav) => (
                        <button
                          key={fav.id}
                          onClick={() => setActiveServiceId(fav.id)}
                          className={`hover:text-white transition-colors underline-offset-2 hover:underline ${
                            activeServiceId === fav.id ? 'text-indigo-400 font-semibold' : 'text-slate-300'
                          }`}
                        >
                          {fav.name}
                        </button>
                      ))}
                    </div>
                  )}
                  {recentServices.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Clock className="w-3 h-3 text-sky-400" />
                      <span>Recent:</span>
                      {recentServices.slice(0, 3).map((rec) =>
                        rec ? (
                          <button
                            key={rec.id}
                            onClick={() => setActiveServiceId(rec.id)}
                            className="text-slate-300 hover:text-white transition-colors"
                          >
                            {rec.name}
                          </button>
                        ) : null
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Trust points */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/80">
              <div>
                <div className="text-xl font-bold font-mono text-white tabular-nums">2.4s</div>
                <div className="text-xs text-slate-400 mt-0.5">Avg. SMS delivery</div>
              </div>
              <div>
                <div className="text-xl font-bold font-mono text-white tabular-nums">180+</div>
                <div className="text-xs text-slate-400 mt-0.5">Countries supported</div>
              </div>
              <div>
                <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums">100%</div>
                <div className="text-xs text-slate-400 mt-0.5">Auto-refund if no SMS</div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Quick Buy Card (Yesim-style widget) */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-semibold text-white">{t.hero.quickBuyTitle}</h3>
                  <p className="text-xs text-slate-400">Ready in 3 seconds · Live SMS inbox included</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400">Total Price</span>
                  <div className="text-xl font-bold font-mono text-indigo-400 tabular-nums">
                    ${calculatedPrice}
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-5">
                {/* Country Selection */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>1. Select Country</span>
                    <span className="text-[11px] text-slate-400">
                      {currentCountry.stockCount.toLocaleString()} numbers available
                    </span>
                  </label>
                  <div className="relative">
                    <select
                      value={activeCountryId}
                      onChange={(e) => setActiveCountryId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
                    >
                      {countries.map((c) => (
                        <option key={c.id} value={c.id} className="bg-slate-900 py-1">
                          {c.flag} {c.name} ({c.dialCode}) — from ${(c.basePrice * 1.1).toFixed(2)}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3.5 top-3 pointer-events-none text-slate-400 text-xs">
                      ▼
                    </div>
                  </div>
                </div>

                {/* Service Selection */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>2. Select Service</span>
                    <span className="text-[11px] text-emerald-400">99.8% Success Route</span>
                  </label>
                  <div className="relative">
                    <select
                      value={activeServiceId}
                      onChange={(e) => setActiveServiceId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id} className="bg-slate-900 py-1">
                          {s.name} ({s.category})
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3.5 top-3 pointer-events-none text-slate-400 text-xs">
                      ▼
                    </div>
                  </div>
                </div>

                {/* Quantity Selection (when multiple numbers available) */}
                {currentCountry.stockCount > 1 && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center justify-between">
                      <span>3. Select Quantity</span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        ${(currentCountry.basePrice * currentService.priceMultiplier).toFixed(2)} each
                      </span>
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 2, 5, 10]
                        .filter((qty) => qty <= maxStock)
                        .map((qty) => (
                          <button
                            key={qty}
                            type="button"
                            onClick={() => setQuantity(qty)}
                            className={`py-2 rounded-xl text-xs font-mono font-bold border transition-colors ${
                              clampedQuantity === qty
                                ? 'bg-indigo-600 border-indigo-500 text-white'
                                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            {qty}x
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                {/* Number Details Preview */}
                <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3.5 text-xs space-y-2">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Destination:</span>
                    <span className="font-medium flex items-center gap-1.5">
                      <span>{currentCountry.flag}</span>
                      <span>{currentCountry.name}</span>
                      <span className="text-slate-400 font-mono">({currentCountry.dialCode})</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Target Service:</span>
                    <span className="font-semibold text-white">
                      {currentService.name} {clampedQuantity > 1 ? `(${clampedQuantity}x)` : ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400">Rental Validity:</span>
                    <span className="text-slate-200">20 minutes (extendable)</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300 pt-1 border-t border-slate-800">
                    <span className="text-slate-400">Refund Guarantee:</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> 100% money back if no SMS
                    </span>
                  </div>
                </div>

                {/* Primary CTA Button */}
                <button
                  onClick={handleInstantBuy}
                  className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 group"
                >
                  <span>{t.hero.activateBtn} (${calculatedPrice})</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>

                {/* Balance reminder */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>Wallet Balance: <strong className="font-mono text-slate-200 tabular-nums">${user.walletBalance.toFixed(2)}</strong></span>
                  <button
                    onClick={() => setCurrentView('wallet')}
                    className="text-indigo-400 hover:text-indigo-300 hover:underline"
                  >
                    Top up funds
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
