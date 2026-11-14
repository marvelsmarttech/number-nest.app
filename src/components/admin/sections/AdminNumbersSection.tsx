import React, { useState, useMemo } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { AdminVirtualNumber } from '../../../types/admin';
import { AdminEmptyState } from '../AdminUiStates';
import {
  Search,
  Plus,
  Upload,
  Trash2,
  Edit3,
  Phone,
  CheckCircle2,
  X,
  Server,
} from 'lucide-react';

const PROVIDERS: AdminVirtualNumber['provider'][] = ['5SIM', 'SMS-Activate', 'Tiger SMS', 'SMS-Man'];
const PRESET_COUNTRIES = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
];
const PRESET_SERVICES = [
  { id: 'whatsapp', name: 'WhatsApp' },
  { id: 'telegram', name: 'Telegram' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'google', name: 'Google / Gmail' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'binance', name: 'Binance' },
  { id: 'discord', name: 'Discord' },
];

export const AdminNumbersSection: React.FC = () => {
  const {
    managedNumbers,
    addVirtualNumber,
    bulkUploadNumbers,
    updateVirtualNumber,
    deleteVirtualNumber,
  } = useAdmin();

  const [tab, setTab] = useState<'all' | 'active' | 'available' | 'expired'>('all');
  const [search, setSearch] = useState('');
  const [providerFilter, setProviderFilter] = useState<string>('all');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [editingNumber, setEditingNumber] = useState<AdminVirtualNumber | null>(null);

  // Add Form State
  const [newPhone, setNewPhone] = useState('+1 (415) 902-8812');
  const [newCountryCode, setNewCountryCode] = useState('US');
  const [newServiceId, setNewServiceId] = useState('whatsapp');
  const [newProvider, setNewProvider] = useState<AdminVirtualNumber['provider']>('5SIM');
  const [newPrice, setNewPrice] = useState('1.10');
  const [newStock, setNewStock] = useState('2500');
  const [newStatus, setNewStatus] = useState<AdminVirtualNumber['status']>('available');

  // Edit Form State
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editProvider, setEditProvider] = useState<AdminVirtualNumber['provider']>('5SIM');
  const [editStatus, setEditStatus] = useState<AdminVirtualNumber['status']>('available');

  // Bulk CSV State
  const [csvInput, setCsvInput] = useState(
    'country_code,country_name,flag,phone_number,service,provider,price\nUS,United States,🇺🇸,+1 (415) 890-4112,WhatsApp,5SIM,1.08\nGB,United Kingdom,🇬🇧,+44 7700 900712,Telegram,SMS-Activate,1.15\nDE,Germany,🇩🇪,+49 1522 904812,Facebook,Tiger SMS,1.45'
  );

  const counts = useMemo(() => {
    return {
      all: managedNumbers.length,
      active: managedNumbers.filter((n) => n.status === 'active').length,
      available: managedNumbers.filter((n) => n.status === 'available').length,
      expired: managedNumbers.filter((n) => n.status === 'expired').length,
    };
  }, [managedNumbers]);

  const filtered = useMemo(() => {
    return managedNumbers.filter((n) => {
      if (tab !== 'all' && n.status !== tab) return false;
      if (providerFilter !== 'all' && n.provider !== providerFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          n.phoneNumber.toLowerCase().includes(q) ||
          n.countryName.toLowerCase().includes(q) ||
          n.serviceName.toLowerCase().includes(q) ||
          (n.assignedUserEmail && n.assignedUserEmail.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [managedNumbers, tab, providerFilter, search]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const country = PRESET_COUNTRIES.find((c) => c.code === newCountryCode) || PRESET_COUNTRIES[0];
    const service = PRESET_SERVICES.find((s) => s.id === newServiceId) || PRESET_SERVICES[0];
    addVirtualNumber({
      phoneNumber: newPhone.trim(),
      countryCode: country.code,
      countryName: country.name,
      countryFlag: country.flag,
      serviceId: service.id,
      serviceName: service.name,
      provider: newProvider,
      status: newStatus,
      price: Number(newPrice) || 1.0,
      stockCount: Number(newStock) || 0,
      assignedUserEmail: newStatus === 'active' ? 'alex.wright@buildscale.io' : null,
      expiresAt: newStatus === 'available' ? 'Ready in Pool' : newStatus === 'active' ? '20m remaining' : 'Expired',
    });
    setIsAddOpen(false);
  };

  const openEditModal = (num: AdminVirtualNumber) => {
    setEditingNumber(num);
    setEditPrice(num.price.toFixed(2));
    setEditStock(String(num.stockCount));
    setEditProvider(num.provider);
    setEditStatus(num.status);
  };

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNumber) return;
    updateVirtualNumber(editingNumber.id, {
      price: Number(editPrice) || editingNumber.price,
      stockCount: Math.max(0, Number(editStock) || 0),
      provider: editProvider,
      status: editStatus,
      expiresAt:
        editStatus === 'available'
          ? 'Ready in Pool'
          : editStatus === 'active'
          ? '20m remaining'
          : 'Expired',
    });
    setEditingNumber(null);
  };

  const handleBulkUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvInput.trim()) return;
    bulkUploadNumbers(csvInput);
    setIsBulkOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Actions & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'active', 'available', 'expired'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors capitalize ${
                tab === t
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {t === 'all' ? 'All Numbers' : t === 'active' ? 'Active Numbers' : t === 'available' ? 'Available Pool' : 'Expired Numbers'}{' '}
              <span className="ml-1 font-mono opacity-80">({counts[t]})</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsBulkOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-400" />
            <span>Bulk Upload CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Virtual Number</span>
          </button>
        </div>
      </div>

      {/* Search & Provider Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search phone number, country, service, or assigned customer email..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={providerFilter}
          onChange={(e) => setProviderFilter(e.target.value)}
          className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All SMS Providers</option>
          {PROVIDERS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No virtual numbers match your filters"
          description="Adjust your search query or status filter, or bulk upload fresh carrier inventory."
          actionLabel="Reset Filters"
          onAction={() => {
            setTab('all');
            setProviderFilter('all');
            setSearch('');
          }}
        />
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Number & Country</th>
                  <th className="px-4 py-3.5 font-semibold">Service</th>
                  <th className="px-4 py-3.5 font-semibold">Assigned Provider</th>
                  <th className="px-4 py-3.5 font-semibold">Price / Stock</th>
                  <th className="px-4 py-3.5 font-semibold">Availability</th>
                  <th className="px-4 py-3.5 font-semibold">Customer / Expiry</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((n) => (
                  <tr key={n.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg leading-none">{n.countryFlag}</span>
                        <div>
                          <div className="font-mono font-bold text-white flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-indigo-400" />
                            <span>{n.phoneNumber}</span>
                          </div>
                          <div className="text-[11px] text-slate-400">{n.countryName} ({n.countryCode})</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-200">{n.serviceName}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={n.provider}
                        onChange={(e) =>
                          updateVirtualNumber(n.id, {
                            provider: e.target.value as AdminVirtualNumber['provider'],
                          })
                        }
                        className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-[11px] text-indigo-300 font-medium focus:outline-none focus:border-indigo-500"
                      >
                        {PROVIDERS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums">
                      <div className="text-emerald-400 font-semibold">${n.price.toFixed(2)}</div>
                      <div className="text-[11px] text-slate-400">{n.stockCount.toLocaleString()} in stock</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                          n.status === 'active'
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : n.status === 'available'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {n.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[11px]">
                      <div className="text-slate-300">{n.assignedUserEmail || 'Unassigned Pool'}</div>
                      <div className="text-slate-500">{n.expiresAt}</div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(n)}
                          className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors"
                          title="Edit pricing, stock & availability"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteVirtualNumber(n.id)}
                          className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-400 transition-colors"
                          title="Delete number"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Number Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleAddSubmit}
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Phone className="w-4 h-4 text-indigo-400" /> Add Virtual Number
              </h3>
              <button type="button" onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Phone Number (E.164)</label>
                <input
                  type="text"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Country</label>
                  <select
                    value={newCountryCode}
                    onChange={(e) => setNewCountryCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    {PRESET_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Service</label>
                  <select
                    value={newServiceId}
                    onChange={(e) => setNewServiceId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    {PRESET_SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">SMS Provider</label>
                  <select
                    value={newProvider}
                    onChange={(e) => setNewProvider(e.target.value as AdminVirtualNumber['provider'])}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Availability</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as AdminVirtualNumber['status'])}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="available">Available Pool</option>
                    <option value="active">Active Rental</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Carrier Stock Count</label>
                  <input
                    type="number"
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
              >
                Save Number
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Pricing & Stock Modal */}
      {editingNumber && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleEditSave}
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-400" /> Edit {editingNumber.phoneNumber}
              </h3>
              <button type="button" onClick={() => setEditingNumber(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Unit Price (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Pool Stock Quantity</label>
                <input
                  type="number"
                  value={editStock}
                  onChange={(e) => setEditStock(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Assigned Carrier Provider</label>
                <select
                  value={editProvider}
                  onChange={(e) => setEditProvider(e.target.value as AdminVirtualNumber['provider'])}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                >
                  {PROVIDERS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Availability Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AdminVirtualNumber['status'])}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="available">Available Pool</option>
                  <option value="active">Active Rental</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingNumber(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bulk Upload CSV Modal */}
      {isBulkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleBulkUpload}
            className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-indigo-400" /> Bulk Upload Carrier Inventory (CSV)
              </h3>
              <button type="button" onClick={() => setIsBulkOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Format: <span className="font-mono text-slate-300">country_code,country_name,flag,phone_number,service,provider,price</span>
            </p>
            <textarea
              rows={6}
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-300 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsBulkOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
              >
                Import Numbers
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
