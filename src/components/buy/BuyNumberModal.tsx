import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Country, Service } from '../../types';
import { WAITING_PAYMENT_VERIFICATION_MESSAGE } from '../../services/numberNestApi';
import {
  X,
  Search,
  Check,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Star,
  Clock,
  Sparkles,
  Server,
  RotateCw,
  CreditCard,
  Wallet,
  Coins,
  Building,
  Minus,
  Plus,
  Inbox,
  CheckCircle2,
} from 'lucide-react';

type PaymentMethodKey =
  | 'wallet'
  | 'paystack'
  | 'flutterwave'
  | 'stripe'
  | 'usdt'
  | 'btc'
  | 'eth'
  | 'bank_transfer';

export const BuyNumberModal: React.FC = () => {
  const {
    isBuyModalOpen,
    setIsBuyModalOpen,
    buyModalInitialStep,
    setBuyModalInitialStep,
    countries,
    services,
    providers,
    buyNumber,
    selectedCountry: initialCountry,
    selectedService: initialService,
    selectedQuantity: initialQuantity,
    setSelectedQuantity,
    user,
    setIsWalletModalOpen,
    applyCoupon,
    activeCoupon,
    pinnedCountries,
    togglePinCountry,
    pinnedFavorites,
    togglePinFavorite,
    recentlyUsedCountryIds,
    recentlyUsedServiceIds,
    recentPairs,
    setCurrentView,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [chosenCountry, setChosenCountry] = useState<Country>(initialCountry || countries[0]);
  const [chosenService, setChosenService] = useState<Service>(initialService || services[0]);
  const [quantity, setQuantity] = useState<number>(initialQuantity || 1);
  const [preferredRoute, setPreferredRoute] = useState<'auto' | '5sim' | 'sms_activate' | 'sms_man' | 'grizzly_sms'>('auto');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>('wallet');
  const [couponInput, setCouponInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [awaitingVerification, setAwaitingVerification] = useState(false);

  // Search and continent filter for countries
  const [countrySearch, setCountrySearch] = useState('');
  const [continentFilter, setContinentFilter] = useState<string>('All');

  // Search and category filter for services
  const [serviceSearch, setServiceSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Sync pre-selected country/service/quantity/step when modal opens
  useEffect(() => {
    if (isBuyModalOpen) {
      const targetCountry = initialCountry || countries[0];
      const maxStock = Math.max(1, targetCountry?.stockCount || 1);
      setChosenCountry(targetCountry);
      if (initialService) setChosenService(initialService);
      setQuantity(Math.min(Math.max(1, initialQuantity || 1), maxStock));
      setStep(buyModalInitialStep || 1);
      setIsProcessing(false);
      setAwaitingVerification(false);
    }
  }, [isBuyModalOpen, initialCountry, initialService, initialQuantity, buyModalInitialStep, countries]);

  if (!isBuyModalOpen) return null;

  const handleClose = () => {
    setIsBuyModalOpen(false);
    setBuyModalInitialStep(1);
    setAwaitingVerification(false);
    setIsProcessing(false);
  };

  const maxAvailableQuantity = Math.max(1, chosenCountry.stockCount);
  const canSelectQuantity = chosenCountry.stockCount > 1;
  const clampedQuantity = Math.min(Math.max(1, quantity), maxAvailableQuantity);

  const handleQuantityChange = (next: number) => {
    const valid = Math.min(Math.max(1, next), maxAvailableQuantity);
    setQuantity(valid);
    setSelectedQuantity(valid);
  };

  const favoriteCountriesList = countries.filter((c) => pinnedCountries.includes(c.code));
  const recentCountriesList = recentlyUsedCountryIds
    .map((id) => countries.find((c) => c.id === id))
    .filter((c): c is Country => Boolean(c));

  const favoriteServicesList = services.filter((s) => pinnedFavorites.includes(s.id));
  const recentServicesList = recentlyUsedServiceIds
    .map((id) => services.find((s) => s.id === id))
    .filter((s): s is Service => Boolean(s));

  const resolvedRecentPairs = recentPairs
    .map((pair) => {
      const country = countries.find((c) => c.id === pair.countryId);
      const service = services.find((s) => s.id === pair.serviceId);
      return country && service ? { country, service } : null;
    })
    .filter((item): item is { country: Country; service: Service } => Boolean(item));

  const filteredCountries = countries.filter((c) => {
    const q = countrySearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.dialCode.includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.continent.toLowerCase().includes(q);
    const matchesContinent =
      continentFilter === 'All'
        ? true
        : continentFilter === 'Favorites'
        ? pinnedCountries.includes(c.code)
        : c.continent === continentFilter;
    return matchesSearch && matchesContinent;
  });

  const filteredServices = services.filter((s) => {
    const q = serviceSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q);
    const matchesCategory =
      categoryFilter === 'All'
        ? true
        : categoryFilter === 'Favorites'
        ? pinnedFavorites.includes(s.id)
        : s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const baseUnitPrice = chosenCountry.basePrice * chosenService.priceMultiplier;
  const discountedUnitPrice = activeCoupon
    ? baseUnitPrice * (1 - activeCoupon.discountPercent / 100)
    : baseUnitPrice;
  const unitPrice = Number(discountedUnitPrice.toFixed(2));
  const subtotalBeforeDiscount = Number((baseUnitPrice * clampedQuantity).toFixed(2));
  const totalPrice = Number((discountedUnitPrice * clampedQuantity).toFixed(2));
  const hasSufficientWalletFunds = user.walletBalance >= totalPrice;
  const canSubmitPayment = paymentMethod !== 'wallet' || hasSufficientWalletFunds;

  const handleCountrySelect = (c: Country) => {
    setChosenCountry(c);
    const nextMax = Math.max(1, c.stockCount);
    if (quantity > nextMax) {
      handleQuantityChange(nextMax);
    }
  };

  const handleSubmitPayment = () => {
    if (!canSubmitPayment) return;
    setIsProcessing(true);
    setAwaitingVerification(false);
    setTimeout(() => {
      const result = buyNumber(
        chosenCountry,
        chosenService,
        preferredRoute === 'auto' ? undefined : preferredRoute,
        clampedQuantity,
        paymentMethod
      );
      setIsProcessing(false);
      if (result.pendingVerification) {
        setAwaitingVerification(true);
      }
    }, 350);
  };

  const handleSelectRecentPair = (country: Country, service: Service) => {
    setChosenCountry(country);
    setChosenService(service);
    handleQuantityChange(1);
    setStep(3);
  };

  const stepMeta: Record<1 | 2 | 3 | 4, { title: string; subtitle: string }> = {
    1: {
      title: 'Choose Country',
      subtitle: '180+ countries with active carrier routes · Star favorites for 1-click access',
    },
    2: {
      title: 'Choose Service & Quantity',
      subtitle: `Selecting SMS-supported service for ${chosenCountry.flag} ${chosenCountry.name}`,
    },
    3: {
      title: 'Review Order',
      subtitle: 'Verify destination, service, quantity, carrier route, and total cost',
    },
    4: {
      title: awaitingVerification ? 'Payment Verification' : 'Proceed to Payment',
      subtitle: awaitingVerification
        ? WAITING_PAYMENT_VERIFICATION_MESSAGE
        : 'Select a payment method to submit your virtual number order',
    },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-sm shrink-0">
              {step}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white truncate">{stepMeta[step].title}</h2>
              <p className="text-xs text-slate-400 truncate">{stepMeta[step].subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* 4-Step progress indicators */}
            <div className="hidden md:flex items-center gap-1 text-[11px] font-mono">
              {[
                { num: 1 as const, label: '1. Country' },
                { num: 2 as const, label: '2. Service' },
                { num: 3 as const, label: '3. Review' },
                { num: 4 as const, label: '4. Payment' },
              ].map((item, idx) => (
                <React.Fragment key={item.num}>
                  {idx > 0 && <span className="text-slate-600">→</span>}
                  <button
                    type="button"
                    disabled={awaitingVerification}
                    onClick={() => !awaitingVerification && setStep(item.num)}
                    className={`px-2 py-0.5 rounded-md transition-colors ${
                      step === item.num
                        ? 'bg-indigo-600 text-white'
                        : step > item.num
                        ? 'bg-slate-800 text-emerald-400'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                </React.Fragment>
              ))}
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {step === 1 && (
            /* STEP 1: Choose Country */
            <div className="space-y-4">
              {resolvedRecentPairs.length > 0 && (
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5 font-medium text-sky-400">
                      <Clock className="w-3.5 h-3.5" /> Recently Used Numbers
                    </span>
                    <span className="text-[10px] text-slate-500">1-click jump to order review</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {resolvedRecentPairs.map(({ country, service }) => (
                      <button
                        key={`${country.id}_${service.id}`}
                        type="button"
                        onClick={() => handleSelectRecentPair(country, service)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 text-xs text-slate-200 flex items-center gap-1.5 transition-colors"
                      >
                        <span>{country.flag}</span>
                        <span className="font-medium text-white">{country.code}</span>
                        <span className="text-slate-500">·</span>
                        <span className="text-indigo-300">{service.name}</span>
                        <span className="font-mono text-[10px] text-emerald-400">
                          ${(country.basePrice * service.priceMultiplier).toFixed(2)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(favoriteCountriesList.length > 0 || recentCountriesList.length > 0) && (
                <div className="space-y-2">
                  {favoriteCountriesList.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                      <span className="text-amber-400 font-medium inline-flex items-center gap-1 mr-1">
                        <Star className="w-3 h-3 fill-amber-400" /> Favorite Countries:
                      </span>
                      {favoriteCountriesList.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleCountrySelect(c)}
                          className={`px-2.5 py-1 rounded-lg border text-xs transition-colors flex items-center gap-1 ${
                            chosenCountry.id === c.id
                              ? 'bg-indigo-600/20 border-indigo-500 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span>{c.flag}</span>
                          <span>{c.name}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {recentCountriesList.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                      <span className="text-sky-400 font-medium inline-flex items-center gap-1 mr-1">
                        <Clock className="w-3 h-3" /> Recent Countries:
                      </span>
                      {recentCountriesList.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleCountrySelect(c)}
                          className={`px-2 py-0.5 rounded-lg border text-[11px] transition-colors flex items-center gap-1 ${
                            chosenCountry.id === c.id
                              ? 'bg-indigo-600/20 border-indigo-500 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <span>{c.flag}</span>
                          <span>{c.code}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search country name, ISO code, or dial code (+1, +44)..."
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-8 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  {countrySearch && (
                    <button
                      type="button"
                      onClick={() => setCountrySearch('')}
                      className="absolute right-2.5 top-2.5 text-slate-500 hover:text-white"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {['All', 'Favorites', 'Europe', 'Americas', 'Asia', 'Africa', 'Oceania'].map((continent) => (
                  <button
                    key={continent}
                    type="button"
                    onClick={() => setContinentFilter(continent)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                      continentFilter === continent
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {continent === 'Favorites' && (
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    )}
                    <span>
                      {continent === 'Favorites'
                        ? `Favorites (${favoriteCountriesList.length})`
                        : continent}
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {filteredCountries.length === 0 ? (
                  <div className="col-span-2 py-8 text-center text-xs text-slate-500 bg-slate-950/50 border border-slate-800 rounded-xl">
                    No countries match your filter. Try clearing the search query.
                  </div>
                ) : (
                  filteredCountries.map((c) => {
                    const isSelected = chosenCountry.id === c.id;
                    const isFav = pinnedCountries.includes(c.code);
                    return (
                      <div
                        key={c.id}
                        onClick={() => handleCountrySelect(c)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') handleCountrySelect(c);
                        }}
                        className={`text-left p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600/15 border-indigo-500 text-white shadow-sm'
                            : 'bg-slate-950/70 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-950'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl shrink-0">{c.flag}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                              <span className="truncate">{c.name}</span>
                              <span className="text-slate-400 font-mono text-[11px]">{c.dialCode}</span>
                            </div>
                            <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                              {c.stockCount.toLocaleString()} in stock · {c.successRate}% rate
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 ml-2">
                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-indigo-400 tabular-nums">
                              ${c.basePrice.toFixed(2)}
                            </span>
                            {isSelected && (
                              <div className="text-[10px] text-emerald-400 flex items-center justify-end gap-0.5">
                                <Check className="w-3 h-3" /> Selected
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePinCountry(c.code);
                            }}
                            className={`p-1 rounded-lg transition-colors ${
                              isFav ? 'text-amber-400 hover:bg-amber-500/10' : 'text-slate-600 hover:text-slate-300'
                            }`}
                            title={isFav ? 'Remove from Favorite Countries' : 'Add to Favorite Countries'}
                          >
                            <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            /* STEP 2: Choose Service & Choose Quantity (if available) */
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{chosenCountry.flag}</span>
                  <span className="font-semibold text-white">{chosenCountry.name}</span>
                  <span className="text-slate-400 font-mono">({chosenCountry.dialCode})</span>
                  <span className="text-[11px] text-emerald-400 font-mono">
                    {chosenCountry.stockCount.toLocaleString()} numbers available
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  Change Country
                </button>
              </div>

              {(favoriteServicesList.length > 0 || recentServicesList.length > 0) && (
                <div className="space-y-2">
                  {favoriteServicesList.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                      <span className="text-amber-400 font-medium inline-flex items-center gap-1 mr-1">
                        <Star className="w-3 h-3 fill-amber-400" /> Favorite Services:
                      </span>
                      {favoriteServicesList.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setChosenService(s)}
                          className={`px-2.5 py-1 rounded-lg border text-xs transition-colors ${
                            chosenService.id === s.id
                              ? 'bg-indigo-600/20 border-indigo-500 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                  )}

                  {recentServicesList.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                      <span className="text-sky-400 font-medium inline-flex items-center gap-1 mr-1">
                        <Clock className="w-3 h-3" /> Recently Used:
                      </span>
                      {recentServicesList.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setChosenService(s)}
                          className={`px-2 py-0.5 rounded-lg border text-[11px] transition-colors ${
                            chosenService.id === s.id
                              ? 'bg-indigo-600/20 border-indigo-500 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search WhatsApp, Telegram, Facebook, Google, Binance..."
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-8 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  {serviceSearch && (
                    <button
                      type="button"
                      onClick={() => setServiceSearch('')}
                      className="absolute right-2.5 top-2.5 text-slate-500 hover:text-white"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {['All', 'Favorites', 'Messaging', 'Social', 'Tech & Cloud', 'Crypto & Finance', 'Shopping', 'Entertainment', 'Other'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`py-1.5 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                        categoryFilter === cat
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {cat === 'Favorites' && (
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      )}
                      <span>
                        {cat === 'Favorites' ? `Favorites (${favoriteServicesList.length})` : cat}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto pr-1">
                {filteredServices.length === 0 ? (
                  <div className="col-span-2 py-8 text-center text-xs text-slate-500 bg-slate-950/50 border border-slate-800 rounded-xl">
                    No services match your search.
                  </div>
                ) : (
                  filteredServices.map((s) => {
                    const isSelected = chosenService.id === s.id;
                    const isFav = pinnedFavorites.includes(s.id);
                    const itemPrice = (chosenCountry.basePrice * s.priceMultiplier).toFixed(2);

                    return (
                      <div
                        key={s.id}
                        onClick={() => setChosenService(s)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setChosenService(s);
                        }}
                        className={`text-left p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600/15 border-indigo-500 text-white shadow-sm'
                            : 'bg-slate-950/70 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-950'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{s.name}</div>
                          <div className="text-[11px] text-slate-400">{s.category}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-2">
                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-indigo-400 tabular-nums">
                              ${itemPrice}
                            </span>
                            <div className="text-[10px] text-emerald-400">{s.successRate}% rate</div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePinFavorite(s.id);
                            }}
                            className={`p-1 rounded-lg transition-colors ${
                              isFav ? 'text-amber-400 hover:bg-amber-500/10' : 'text-slate-600 hover:text-slate-300'
                            }`}
                            title={isFav ? 'Unpin Favorite Service' : 'Pin Favorite Service'}
                          >
                            <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Choose Quantity (if available) */}
              {canSelectQuantity && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-white block">Choose Quantity</span>
                      <span className="text-[11px] text-slate-400">
                        Up to {maxAvailableQuantity.toLocaleString()} numbers available for {chosenCountry.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-indigo-400 tabular-nums">
                      ${unitPrice.toFixed(2)} / number
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 5, 10]
                        .filter((preset) => preset <= maxAvailableQuantity)
                        .map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleQuantityChange(preset)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                              clampedQuantity === preset
                                ? 'bg-indigo-600 border-indigo-500 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            {preset}x
                          </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(clampedQuantity - 1)}
                        disabled={clampedQuantity <= 1}
                        className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={maxAvailableQuantity}
                        value={clampedQuantity}
                        onChange={(e) => handleQuantityChange(parseInt(e.target.value, 10) || 1)}
                        className="w-12 text-center bg-transparent text-xs font-mono font-bold text-white focus:outline-none tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(clampedQuantity + 1)}
                        disabled={clampedQuantity >= maxAvailableQuantity}
                        className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            /* STEP 3: Review Order */
            <div className="space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                  <span className="font-semibold text-white">Order Configuration Summary</span>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    Edit Selection
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Country Destination:</span>
                  <span className="font-semibold text-white">
                    {chosenCountry.flag} {chosenCountry.name} ({chosenCountry.dialCode})
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Verification Service:</span>
                  <span className="font-semibold text-white">
                    {chosenService.name} ({chosenService.category})
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Quantity:</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {clampedQuantity} {clampedQuantity === 1 ? 'number' : 'numbers'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Unit Price:</span>
                  <span className="font-mono text-slate-200 tabular-nums">${unitPrice.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Rental Window:</span>
                  <span className="text-slate-200">20 minutes (extendable in inbox)</span>
                </div>
              </div>

              {/* Preferred Carrier Route Selector + Promo Coupon */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-center gap-2 text-xs">
                  <Server className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <select
                    value={preferredRoute}
                    onChange={(e) =>
                      setPreferredRoute(
                        e.target.value as 'auto' | '5sim' | 'sms_activate' | 'sms_man' | 'grizzly_sms'
                      )
                    }
                    className="flex-1 bg-transparent text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="auto" className="bg-slate-900">
                      Auto-Smart Route (Priority #1 Failover)
                    </option>
                    {providers.map((p) => (
                      <option key={p.id} value={p.key} className="bg-slate-900">
                        {p.name} ({p.latencyMs}ms · {p.successRate24h}%)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-2 flex items-center gap-2 text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 ml-1" />
                  <input
                    type="text"
                    placeholder="Promo code (e.g. WELCOME50)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="flex-1 bg-transparent px-1 py-1 text-xs text-white uppercase font-mono placeholder-slate-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => applyCoupon(couponInput)}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* Total Calculation & Guarantee */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Total Order Amount:</span>
                  <div className="text-right">
                    {activeCoupon && (
                      <span className="text-xs text-slate-500 line-through mr-2 font-mono">
                        ${subtotalBeforeDiscount.toFixed(2)}
                      </span>
                    )}
                    <span className="font-mono text-lg font-bold text-indigo-400 tabular-nums">
                      ${totalPrice.toFixed(2)}
                    </span>
                    {activeCoupon && (
                      <span className="ml-2 text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono">
                        {activeCoupon.code} (-{activeCoupon.discountPercent}%)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] pt-2 border-t border-slate-800/80">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Once payment is verified by the backend, your number is assigned automatically and the SMS Inbox opens to wait for incoming SMS.
                  </span>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            /* STEP 4: Proceed to Payment / Waiting for Payment Verification */
            <div className="space-y-4">
              {!awaitingVerification ? (
                <>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-white">
                        {chosenCountry.flag} {chosenCountry.name} · {chosenService.name} ({clampedQuantity}x)
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Available Wallet Balance: <span className="font-mono text-slate-200">${user.walletBalance.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 uppercase block">Total Due</span>
                      <span className="font-mono text-lg font-bold text-indigo-400 tabular-nums">
                        ${totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-300 block">Select Payment Method</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('wallet')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'wallet'
                            ? 'bg-indigo-600/15 border-indigo-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Wallet className="w-4 h-4 text-emerald-400 mb-1" />
                        <div className="text-xs font-bold">Wallet</div>
                        <div className="text-[10px] text-slate-400 font-mono">${user.walletBalance.toFixed(2)}</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('paystack')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'paystack'
                            ? 'bg-indigo-600/15 border-indigo-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 text-sky-400 mb-1" />
                        <div className="text-xs font-bold">Paystack</div>
                        <div className="text-[10px] text-slate-400">Cards / Bank</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('flutterwave')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'flutterwave'
                            ? 'bg-indigo-600/15 border-indigo-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 text-amber-400 mb-1" />
                        <div className="text-xs font-bold">Flutterwave</div>
                        <div className="text-[10px] text-slate-400">MoMo / Cards</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('stripe')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'stripe'
                            ? 'bg-indigo-600/15 border-indigo-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 text-indigo-400 mb-1" />
                        <div className="text-xs font-bold">Stripe</div>
                        <div className="text-[10px] text-slate-400">Visa / MC / Apple Pay</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('usdt')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'usdt'
                            ? 'bg-emerald-600/15 border-emerald-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Coins className="w-4 h-4 text-emerald-400 mb-1" />
                        <div className="text-xs font-bold">USDT</div>
                        <div className="text-[10px] text-slate-400">TRC-20 / ERC-20</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('btc')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'btc'
                            ? 'bg-amber-600/15 border-amber-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Coins className="w-4 h-4 text-amber-400 mb-1" />
                        <div className="text-xs font-bold">Bitcoin</div>
                        <div className="text-[10px] text-slate-400">BTC SegWit</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('eth')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'eth'
                            ? 'bg-sky-600/15 border-sky-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Coins className="w-4 h-4 text-sky-400 mb-1" />
                        <div className="text-xs font-bold">Ethereum</div>
                        <div className="text-[10px] text-slate-400">ETH ERC-20</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bank_transfer')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'bank_transfer'
                            ? 'bg-purple-600/15 border-purple-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Building className="w-4 h-4 text-purple-400 mb-1" />
                        <div className="text-xs font-bold">Manual Transfer</div>
                        <div className="text-[10px] text-slate-400">SEPA / SWIFT</div>
                      </button>
                    </div>
                  </div>

                  {paymentMethod === 'wallet' && !hasSufficientWalletFunds && (
                    <div className="p-3 bg-rose-950/40 border border-rose-900/60 rounded-xl text-rose-300 text-xs flex items-center justify-between gap-2">
                      <span>
                        Insufficient wallet balance (${user.walletBalance.toFixed(2)} available, ${totalPrice.toFixed(2)} required).
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          handleClose();
                          setIsWalletModalOpen(true);
                        }}
                        className="underline font-semibold hover:text-white shrink-0"
                      >
                        Top Up Wallet
                      </button>
                    </div>
                  )}
                </>
              ) : (
                /* Processing state: Waiting for payment verification... */
                <div className="p-6 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                      <RotateCw className="w-5 h-5 text-amber-400 animate-spin" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-white">
                        {WAITING_PAYMENT_VERIFICATION_MESSAGE}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Your order for{' '}
                        <span className="text-white font-semibold">
                          {clampedQuantity}x {chosenCountry.flag} {chosenCountry.name} ({chosenService.name})
                        </span>{' '}
                        totalling <span className="font-mono text-indigo-300">${totalPrice.toFixed(2)}</span> has been submitted.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-slate-800 text-xs">
                    {[
                      { label: '1. Payment submitted', done: true, active: false },
                      { label: '2. Waiting for payment verification...', done: false, active: true },
                      { label: '3. Backend assigns virtual number automatically', done: false, active: false },
                      { label: '4. SMS Inbox opens & waits for incoming SMS', done: false, active: false },
                    ].map((stage, i) => (
                      <div key={i} className="flex items-center gap-2.5">
                        {stage.done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : stage.active ? (
                          <span className="w-4 h-4 flex items-center justify-center shrink-0">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                          </span>
                        ) : (
                          <span className="w-4 h-4 flex items-center justify-center shrink-0">
                            <span className="w-2 h-2 rounded-full bg-slate-700" />
                          </span>
                        )}
                        <span
                          className={
                            stage.done
                              ? 'text-emerald-400 font-medium'
                              : stage.active
                              ? 'text-amber-300 font-semibold'
                              : 'text-slate-500'
                          }
                        >
                          {stage.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        setCurrentView('inbox');
                      }}
                      className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Inbox className="w-3.5 h-3.5" />
                      <span>Open SMS Inbox</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3">
          {step === 1 && (
            <>
              <div className="text-xs text-slate-400">
                Selected: <strong className="text-white">{chosenCountry.flag} {chosenCountry.name}</strong>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <span>Continue to Service</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="py-2 px-3 text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Country</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <span>Review Order (${totalPrice.toFixed(2)})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="py-2 px-3 text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Service</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <span>Proceed to Payment (${totalPrice.toFixed(2)})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {step === 4 && !awaitingVerification && (
            <>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="py-2 px-3 text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Review</span>
              </button>
              <button
                type="button"
                onClick={handleSubmitPayment}
                disabled={!canSubmitPayment || isProcessing}
                className={`py-2.5 px-5 text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all ${
                  canSubmitPayment && !isProcessing
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer active:scale-95'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                {isProcessing ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{WAITING_PAYMENT_VERIFICATION_MESSAGE}</span>
                  </>
                ) : (
                  <>
                    <span>Submit Payment (${totalPrice.toFixed(2)})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </>
          )}

          {step === 4 && awaitingVerification && (
            <>
              <span className="text-xs text-amber-300 font-medium">{WAITING_PAYMENT_VERIFICATION_MESSAGE}</span>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  setCurrentView('inbox');
                }}
                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                <Inbox className="w-3.5 h-3.5" />
                <span>Open SMS Inbox</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
