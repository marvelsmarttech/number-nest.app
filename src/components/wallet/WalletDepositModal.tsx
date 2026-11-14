import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X } from 'lucide-react';
import { WAITING_PAYMENT_VERIFICATION_MESSAGE } from '../../services/numberNestApi';

export const WalletDepositModal: React.FC = () => {
  const { isWalletModalOpen, setIsWalletModalOpen, user, fundWallet, copyToClipboard } = useApp();

  const [selectedMethod, setSelectedMethod] = useState<
    'paystack' | 'flutterwave' | 'stripe' | 'usdt' | 'btc' | 'eth' | 'manual_transfer'
  >('paystack');
  const [selectedAmount, setSelectedAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState('');
  const [wireRef, setWireRef] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  const cryptoAddresses: Record<'usdt' | 'btc' | 'eth', { label: string; coin: 'USDT' | 'BTC' | 'ETH'; addr: string }> = {
    usdt: { label: 'USDT (TRC-20 / ERC-20)', coin: 'USDT', addr: 'TN9sYv7Q3R9vW4K8q1L5mB2P9zZ8X4c7' },
    btc: { label: 'Bitcoin (Native SegWit)', coin: 'BTC', addr: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh' },
    eth: { label: 'Ethereum (ERC-20)', coin: 'ETH', addr: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  };

  if (!isWalletModalOpen) return null;

  const isCrypto = selectedMethod === 'usdt' || selectedMethod === 'btc' || selectedMethod === 'eth';

  const handleClose = () => {
    setPendingMessage(null);
    setIsWalletModalOpen(false);
  };

  const handleDeposit = () => {
    const finalAmount = customAmount ? parseFloat(customAmount) : selectedAmount;
    if (isNaN(finalAmount) || finalAmount <= 0) return;

    setIsProcessing(true);
    setPendingMessage(null);
    setTimeout(() => {
      const ref =
        selectedMethod === 'manual_transfer' && wireRef.trim()
          ? `wire_${wireRef.trim()}`
          : `${selectedMethod}_ref_${Math.floor(100000 + Math.random() * 900000)}`;
      const gatewayKey: 'stripe' | 'paystack' | 'flutterwave' | 'crypto' = isCrypto
        ? 'crypto'
        : selectedMethod === 'manual_transfer'
        ? 'stripe'
        : selectedMethod;
      fundWallet(
        finalAmount,
        gatewayKey,
        selectedMethod === 'paystack' || selectedMethod === 'flutterwave'
          ? 'NGN'
          : isCrypto
          ? cryptoAddresses[selectedMethod].coin
          : 'USD',
        ref
      );
      setIsProcessing(false);
      setPendingMessage(WAITING_PAYMENT_VERIFICATION_MESSAGE);
      setCustomAmount('');
      setWireRef('');
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Top Up Wallet Balance</h2>
            <p className="text-xs text-slate-400">
              Current: <strong className="text-slate-200 font-mono tabular-nums">${user.walletBalance.toFixed(2)}</strong>
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Methods: Paystack, Flutterwave, Stripe, USDT, Bitcoin, Ethereum, Manual Transfer */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-2">Select Payment Method</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setSelectedMethod('paystack')}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  selectedMethod === 'paystack'
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold text-white">Paystack</div>
                <div className="text-[10px] text-slate-500">NGN Cards/USSD</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('flutterwave')}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  selectedMethod === 'flutterwave'
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold text-white">Flutterwave</div>
                <div className="text-[10px] text-slate-500">M-Pesa / MoMo</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('stripe')}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  selectedMethod === 'stripe'
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold text-white">Stripe</div>
                <div className="text-[10px] text-slate-500">Visa, MC, Amex</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('usdt')}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  selectedMethod === 'usdt'
                    ? 'bg-emerald-600/20 border-emerald-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold text-emerald-400">USDT</div>
                <div className="text-[10px] text-slate-500">TRC-20 / ERC-20</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('btc')}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  selectedMethod === 'btc'
                    ? 'bg-amber-600/20 border-amber-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold text-amber-400">Bitcoin</div>
                <div className="text-[10px] text-slate-500">BTC SegWit</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('eth')}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  selectedMethod === 'eth'
                    ? 'bg-sky-600/20 border-sky-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold text-sky-400">Ethereum</div>
                <div className="text-[10px] text-slate-500">ETH ERC-20</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('manual_transfer')}
                className={`col-span-2 p-2.5 rounded-xl border text-center transition-all ${
                  selectedMethod === 'manual_transfer'
                    ? 'bg-purple-600/20 border-purple-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold text-purple-300">Manual Transfer</div>
                <div className="text-[10px] text-slate-500">SEPA / SWIFT / ACH Wire</div>
              </button>
            </div>
          </div>

          {/* Amount Presets */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">Select Top-Up Amount</label>
            <div className="grid grid-cols-4 gap-2">
              {[10, 25, 50, 100].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setSelectedAmount(amt);
                    setCustomAmount('');
                  }}
                  className={`py-2 rounded-xl text-xs font-bold font-mono border transition-all ${
                    selectedAmount === amt && !customAmount
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>

            <div className="relative pt-1">
              <span className="absolute left-3 top-3.5 text-slate-500 font-mono text-xs">$</span>
              <input
                type="number"
                placeholder="Or custom amount..."
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                min="5"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-7 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Crypto Address preview if selected */}
          {isCrypto && (
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Network: {cryptoAddresses[selectedMethod].label}</span>
                <span className="text-emerald-400 font-mono font-bold">0% Fee</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="font-mono text-slate-300 truncate">{cryptoAddresses[selectedMethod].addr}</div>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      cryptoAddresses[selectedMethod].addr,
                      `${cryptoAddresses[selectedMethod].coin} Address Copied`
                    )
                  }
                  className="text-indigo-400 font-bold hover:underline shrink-0"
                >
                  Copy
                </button>
              </div>
            </div>
          )}

          {/* Manual Transfer Wire preview */}
          {selectedMethod === 'manual_transfer' && (
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-semibold">Bank Wire IBAN:</span>
                <span className="font-mono text-purple-300">DE89 3704 0044 0532 0130 00</span>
              </div>
              <input
                type="text"
                value={wireRef}
                onChange={(e) => setWireRef(e.target.value)}
                placeholder="Optional wire transfer reference..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {pendingMessage && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-2">
              <p className="font-semibold text-amber-300">Awaiting Backend Verification</p>
              <p className="text-[11px] leading-relaxed">{pendingMessage}</p>
            </div>
          )}

          {pendingMessage ? (
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-all"
            >
              Done
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDeposit}
              disabled={isProcessing}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
            >
              {isProcessing ? WAITING_PAYMENT_VERIFICATION_MESSAGE : `Proceed to Payment ($${customAmount || selectedAmount})`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
