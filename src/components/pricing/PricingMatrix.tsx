import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Zap, ArrowRight, Check } from 'lucide-react';

export const PricingMatrix: React.FC = () => {
  const { countries, services, setSelectedCountry, setSelectedService, setIsBuyModalOpen } = useApp();

  const [selectedServiceId, setSelectedServiceId] = useState('whatsapp');

  const activeService = services.find((s) => s.id === selectedServiceId) || services[0];

  const handleSelectPair = (countryId: string) => {
    const country = countries.find((c) => c.id === countryId) || countries[0];
    setSelectedCountry(country);
    setSelectedService(activeService);
    setIsBuyModalOpen(true);
  };

  const volumeTiers = [
    {
      name: 'Starter / Pay-as-you-go',
      description: 'Ideal for individuals, QA teams, and small businesses',
      discount: 'Standard Retail',
      minDeposit: '$5.00',
      sla: 'Standard carrier queues',
      features: ['20-minute rental window', 'Real-time WebSocket stream', '100% Auto-refund guarantee', 'Community support'],
    },
    {
      name: 'Growth & Agency',
      description: 'For digital agencies, crypto trading desks, and multi-account teams',
      discount: '15% Volume Discount',
      minDeposit: '$250.00',
      sla: 'Priority routing & auto-failover',
      features: ['Priority carrier multiplexer', 'Priority SMS verification routing', 'Extended 60-min rental option', 'Dedicated Slack / Telegram support'],
      popular: true,
    },
    {
      name: 'Enterprise Tier',
      description: 'For large fintechs, aggregators, and global identity platforms',
      discount: '30% Volume Discount',
      minDeposit: '$1,000.00+',
      sla: 'Sub-2s dedicated routes & 99.99% SLA',
      features: ['Dedicated private SIM pools', 'Dedicated SLA & account manager', 'Bespoke country sourcing on-demand', '24/7 dedicated telecom engineers'],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Title */}
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Transparent, Pay-as-you-go Virtual Number Pricing
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Zero monthly subscriptions. Only pay when an SMS code is delivered. 100% money-back if no SMS arrives.
        </p>
      </div>

      {/* Service Selector for Matrix */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300">
            Compare Country Rates for Target Service:
          </label>
          <span className="text-xs text-indigo-400 font-mono">
            Showing rates for: <strong className="text-white">{activeService.name}</strong>
          </span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {services.slice(0, 8).map((srv) => (
            <button
              key={srv.id}
              onClick={() => setSelectedServiceId(srv.id)}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
                selectedServiceId === srv.id
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {srv.name}
            </button>
          ))}
        </div>

        {/* Pricing Comparison Table */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-5">Country</th>
                  <th className="py-3 px-5">Dial Code</th>
                  <th className="py-3 px-5">Stock Available</th>
                  <th className="py-3 px-5">Avg Delivery Speed</th>
                  <th className="py-3 px-5">Success Rate</th>
                  <th className="py-3 px-5 text-right">Price per OTP</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {countries.slice(0, 10).map((c) => {
                  const price = (c.basePrice * activeService.priceMultiplier).toFixed(2);
                  return (
                    <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-5 flex items-center gap-2.5 font-semibold text-white">
                        <span className="text-xl">{c.flag}</span>
                        <span>{c.name}</span>
                      </td>
                      <td className="py-3.5 px-5 font-mono text-slate-400">{c.dialCode}</td>
                      <td className="py-3.5 px-5 font-mono text-slate-300 tabular-nums">
                        {c.stockCount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-5 text-slate-300 flex items-center gap-1 font-mono">
                        <Zap className="w-3.5 h-3.5 text-indigo-400" /> 2.1s - 3.4s
                      </td>
                      <td className="py-3.5 px-5 font-mono font-bold text-emerald-400 tabular-nums">
                        {c.successRate}%
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono font-bold text-base text-white tabular-nums">
                        ${price}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => handleSelectPair(c.id)}
                          className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs"
                        >
                          Activate
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Volume Tiers Grid */}
      <div className="space-y-6 pt-6">
        <div>
          <h2 className="text-xl font-bold text-white">Volume & Enterprise Tier Discounts</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Automatic discounts unlocked as your monthly verification volume scales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {volumeTiers.map((tier) => (
            <div
              key={tier.name}
              className={`p-6 rounded-2xl border flex flex-col justify-between space-y-6 ${
                tier.popular
                  ? 'bg-slate-900 border-indigo-500/80 shadow-indigo-500/10 shadow-2xl relative'
                  : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">{tier.name}</h3>
                  {tier.popular && (
                    <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800">
                      Most Popular
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{tier.description}</p>
                <div className="pt-2">
                  <div className="text-2xl font-black font-mono text-white">{tier.discount}</div>
                  <div className="text-xs text-slate-500 mt-0.5">Min. deposit: {tier.minDeposit}</div>
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-800 text-xs text-slate-300">
                  {tier.features.map((feat) => (
                    <div key={feat} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setIsBuyModalOpen(true)}
                className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all ${
                  tier.popular
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
              >
                Choose {tier.name.split('/')[0]}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
