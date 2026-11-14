import React, { useState, useMemo } from 'react';
import { useApp } from '../../../context/AppContext';
import { Country, Service } from '../../../types';
import { AdminEmptyState } from '../AdminUiStates';
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  X,
  Globe,
  Layers,
  CheckCircle2,
} from 'lucide-react';

const CONTINENTS: Country['continent'][] = ['Americas', 'Europe', 'Asia', 'Africa', 'Oceania'];
const SERVICE_CATEGORIES: Service['category'][] = [
  'Messaging',
  'Social',
  'Tech & Cloud',
  'Crypto & Finance',
  'Shopping',
  'Entertainment',
  'Other',
];
const ICON_KEYS = ['message-circle', 'send', 'bot', 'mail', 'bitcoin', 'music', 'gamepad', 'shopping-bag', 'globe', 'shield'];
const FLAG_OPTIONS = ['🇺🇸', '🇬🇧', '🇩🇪', '🇫🇷', '🇨🇦', '🇳🇬', '🇧🇷', '🇮🇳', '🇯🇵', '🇰🇷', '🇦🇺', '🇪🇸', '🇮🇹', '🇸🇬', '🇳🇱'];

export const AdminCountriesSection: React.FC = () => {
  const { countries, addCountry, updateCountryConfig, deleteCountry } = useApp();
  const [search, setSearch] = useState('');
  const [continentFilter, setContinentFilter] = useState('all');
  const [availFilter, setAvailFilter] = useState<'all' | 'enabled' | 'disabled'>('all');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editing, setEditing] = useState<Country | null>(null);

  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('JP');
  const [formDial, setFormDial] = useState('+81');
  const [formFlag, setFormFlag] = useState('🇯🇵');
  const [formContinent, setFormContinent] = useState<Country['continent']>('Asia');
  const [formPrice, setFormPrice] = useState('1.15');
  const [formStock, setFormStock] = useState('4200');
  const [formSuccess, setFormSuccess] = useState('99.4');
  const [formAvailable, setFormAvailable] = useState(true);

  const filtered = useMemo(() => {
    return countries.filter((c) => {
      if (continentFilter !== 'all' && c.continent !== continentFilter) return false;
      const isAvail = c.available !== false;
      if (availFilter === 'enabled' && !isAvail) return false;
      if (availFilter === 'disabled' && isAvail) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!c.name.toLowerCase().includes(q) && !c.code.toLowerCase().includes(q) && !c.dialCode.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [countries, continentFilter, availFilter, search]);

  const openAdd = () => {
    setFormName('');
    setFormCode('SG');
    setFormDial('+65');
    setFormFlag('🇸🇬');
    setFormContinent('Asia');
    setFormPrice('1.25');
    setFormStock('3500');
    setFormSuccess('99.2');
    setFormAvailable(true);
    setIsAddOpen(true);
  };

  const openEdit = (c: Country) => {
    setEditing(c);
    setFormName(c.name);
    setFormCode(c.code);
    setFormDial(c.dialCode);
    setFormFlag(c.flag);
    setFormContinent(c.continent);
    setFormPrice(c.basePrice.toFixed(2));
    setFormStock(String(c.stockCount));
    setFormSuccess(String(c.successRate));
    setFormAvailable(c.available !== false);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addCountry({
      code: formCode.toUpperCase(),
      name: formName.trim() || 'Singapore',
      dialCode: formDial.trim() || '+65',
      flag: formFlag,
      continent: formContinent,
      stockCount: Number(formStock) || 1000,
      basePrice: Number(formPrice) || 1.0,
      successRate: Number(formSuccess) || 99.0,
      popular: false,
      available: formAvailable,
    });
    setIsAddOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateCountryConfig(editing.id, {
      name: formName.trim() || editing.name,
      code: formCode.toUpperCase(),
      dialCode: formDial.trim(),
      flag: formFlag,
      continent: formContinent,
      basePrice: Number(formPrice) || editing.basePrice,
      stockCount: Math.max(0, Number(formStock) || 0),
      successRate: Number(formSuccess) || editing.successRate,
      available: formAvailable,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Country Inventory & Availability ({countries.length})</h2>
            <p className="text-xs text-slate-400">Add, edit, or toggle global telecom destinations synced with the customer marketplace.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Add Country
        </button>
      </div>

      {/* Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search country name, ISO code, or dial code..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={continentFilter}
          onChange={(e) => setContinentFilter(e.target.value)}
          className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Continents</option>
          {CONTINENTS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={availFilter}
          onChange={(e) => setAvailFilter(e.target.value as 'all' | 'enabled' | 'disabled')}
          className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Statuses</option>
          <option value="enabled">Available</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No countries match your filter"
          description="Clear search or add a new country destination."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setContinentFilter('all');
            setAvailFilter('all');
          }}
        />
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Country & Flag</th>
                  <th className="px-4 py-3.5 font-semibold">Continent / Dial</th>
                  <th className="px-4 py-3.5 font-semibold">Base Price</th>
                  <th className="px-4 py-3.5 font-semibold">Stock Pool</th>
                  <th className="px-4 py-3.5 font-semibold">Success SLA</th>
                  <th className="px-4 py-3.5 font-semibold">Availability</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((c) => {
                  const isAvail = c.available !== false;
                  return (
                    <tr key={c.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl leading-none">{c.flag}</span>
                          <div>
                            <div className="font-semibold text-white">{c.name}</div>
                            <div className="text-[11px] font-mono text-slate-400">{c.code}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-300">
                        {c.continent} · <span className="font-mono text-slate-400">{c.dialCode}</span>
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-emerald-400 font-semibold">
                        ${c.basePrice.toFixed(2)}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-slate-300">
                        {c.stockCount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-indigo-400">
                        {c.successRate}%
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => updateCountryConfig(c.id, { available: !isAvail })}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border transition-colors ${
                            isAvail
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {isAvail ? 'Available' : 'Disabled'}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(c)}
                            className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white"
                            title="Edit country"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCountry(c.id)}
                            className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-950/60 border border-slate-800 text-slate-400 hover:text-rose-400"
                            title="Delete country"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Country Modal */}
      {(isAddOpen || editing) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <form
            onSubmit={editing ? handleSaveEdit : handleSaveAdd}
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                {editing ? `Edit ${editing.name}` : 'Add Country Destination'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddOpen(false);
                  setEditing(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-400 mb-1">Country Name</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Singapore"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Flag</label>
                  <select
                    value={formFlag}
                    onChange={(e) => setFormFlag(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    {FLAG_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">ISO Code</label>
                  <input
                    type="text"
                    required
                    maxLength={3}
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Dial Code</label>
                  <input
                    type="text"
                    required
                    value={formDial}
                    onChange={(e) => setFormDial(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Continent</label>
                  <select
                    value={formContinent}
                    onChange={(e) => setFormContinent(e.target.value as Country['continent'])}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    {CONTINENTS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Base Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Stock Pool</label>
                  <input
                    type="number"
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">SLA (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formSuccess}
                    onChange={(e) => setFormSuccess(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-slate-300 pt-1">
                <input
                  type="checkbox"
                  checked={formAvailable}
                  onChange={(e) => setFormAvailable(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600"
                />
                <span>Available for customer number purchases</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddOpen(false);
                  setEditing(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> {editing ? 'Save Country' : 'Create Country'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const AdminServicesSection: React.FC = () => {
  const { services, addService, updateServiceConfig, deleteService } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<Service['category']>('Messaging');
  const [formIconKey, setFormIconKey] = useState('message-circle');
  const [formMultiplier, setFormMultiplier] = useState('1.15');
  const [formSuccess, setFormSuccess] = useState('99.4');
  const [formDesc, setFormDesc] = useState('');
  const [formAvailable, setFormAvailable] = useState(true);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!s.name.toLowerCase().includes(q) && !s.description.toLowerCase().includes(q) && !s.category.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [services, categoryFilter, search]);

  const openAdd = () => {
    setFormName('');
    setFormCategory('Messaging');
    setFormIconKey('message-circle');
    setFormMultiplier('1.25');
    setFormSuccess('99.5');
    setFormDesc('Automated OTP verification route');
    setFormAvailable(true);
    setIsAddOpen(true);
  };

  const openEdit = (s: Service) => {
    setEditing(s);
    setFormName(s.name);
    setFormCategory(s.category);
    setFormIconKey(s.iconKey);
    setFormMultiplier(s.priceMultiplier.toFixed(2));
    setFormSuccess(String(s.successRate));
    setFormDesc(s.description);
    setFormAvailable(s.available !== false);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addService({
      name: formName.trim() || 'New Platform',
      category: formCategory,
      iconKey: formIconKey,
      priceMultiplier: Number(formMultiplier) || 1.0,
      description: formDesc.trim() || 'SMS OTP verification platform',
      successRate: Number(formSuccess) || 99.0,
      popular: false,
      available: formAvailable,
    });
    setIsAddOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateServiceConfig(editing.id, {
      name: formName.trim() || editing.name,
      category: formCategory,
      iconKey: formIconKey,
      priceMultiplier: Number(formMultiplier) || editing.priceMultiplier,
      description: formDesc.trim() || editing.description,
      successRate: Number(formSuccess) || editing.successRate,
      available: formAvailable,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Service & Platform Catalog ({services.length})</h2>
            <p className="text-xs text-slate-400">Configure supported platforms, pricing multipliers, icons, and categories.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> Add Service
        </button>
      </div>

      {/* Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search service name, category, or description..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Categories</option>
          {SERVICE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No services match your filter"
          description="Clear search or add a new target platform."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCategoryFilter('all');
          }}
        />
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Service & Icon Key</th>
                  <th className="px-4 py-3.5 font-semibold">Category</th>
                  <th className="px-4 py-3.5 font-semibold">Price Multiplier</th>
                  <th className="px-4 py-3.5 font-semibold">Delivery SLA</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((s) => {
                  const isAvail = s.available !== false;
                  return (
                    <tr key={s.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-white">{s.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">icon: {s.iconKey} · {s.description}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300">
                          {s.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-emerald-400 font-semibold">
                        {s.priceMultiplier.toFixed(2)}x
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-indigo-400">{s.successRate}%</td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => updateServiceConfig(s.id, { available: !isAvail })}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border ${
                            isAvail
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {isAvail ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(s)}
                            className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white"
                            title="Edit service"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteService(s.id)}
                            className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-950/60 border border-slate-800 text-slate-400 hover:text-rose-400"
                            title="Delete service"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {(isAddOpen || editing) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <form
            onSubmit={editing ? handleSaveEdit : handleSaveAdd}
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                {editing ? `Edit ${editing.name}` : 'Add Target Service'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddOpen(false);
                  setEditing(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Service Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Signal Messenger"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as Service['category'])}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    {SERVICE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Icon Identifier</label>
                  <select
                    value={formIconKey}
                    onChange={(e) => setFormIconKey(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  >
                    {ICON_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Price Multiplier (x)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={formMultiplier}
                    onChange={(e) => setFormMultiplier(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Success SLA (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formSuccess}
                    onChange={(e) => setFormSuccess(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Description</label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <label className="flex items-center gap-2 text-slate-300 pt-1">
                <input
                  type="checkbox"
                  checked={formAvailable}
                  onChange={(e) => setFormAvailable(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600"
                />
                <span>Active in storefront catalog</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddOpen(false);
                  setEditing(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> {editing ? 'Save Service' : 'Create Service'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
