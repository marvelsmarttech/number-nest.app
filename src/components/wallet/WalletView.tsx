import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  RotateCcw,
  CreditCard,
  QrCode,
  Download,
  CheckCircle2,
  ExternalLink,
  Coins,
  ShieldCheck,
  Plus,
  ArrowUpCircle,
  FileText,
  Printer,
  X,
  Building,
  Bitcoin,
} from 'lucide-react';
import { WalletTransaction } from '../../types';
import { MONTHLY_SPENDING_DATA } from '../../data/mockData';
import { WAITING_PAYMENT_VERIFICATION_MESSAGE } from '../../services/numberNestApi';

export const WalletView: React.FC = () => {
  const {
    user,
    transactions,
    orders,
    refundRequests,
    submitRefundRequest,
    fundWallet,
    requestWithdrawal,
    copyToClipboard,
    setIsBuyModalOpen,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'deposits' | 'purchases' | 'refunds' | 'withdrawals'>('all');
  const [selectedMethod, setSelectedMethod] = useState<
    'paystack' | 'flutterwave' | 'stripe' | 'usdt' | 'btc' | 'eth' | 'bank_transfer'
  >('stripe');
  const [chartView, setChartView] = useState<'monthly' | 'weekly'>('monthly');
  const [bankTransferRef, setBankTransferRef] = useState('');
  const [depositAmount, setDepositAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState('');
  const [isDepositProcessing, setIsDepositProcessing] = useState(false);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);

  // Refund request modal state
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundOrderId, setRefundOrderId] = useState(orders[0]?.orderId || 'NN-2026-8492');
  const [refundReason, setRefundReason] = useState('');

  // Withdrawal modal state
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState(50);
  const [withdrawMethod, setWithdrawMethod] = useState<'USDT (TRC-20)' | 'Bitcoin' | 'Ethereum' | 'Bank Wire'>('USDT (TRC-20)');
  const [withdrawAddress, setWithdrawAddress] = useState('');

  // Selected transaction for receipt modal
  const [selectedTxForReceipt, setSelectedTxForReceipt] = useState<WalletTransaction | null>(null);

  const cryptoAddresses: Record<'usdt' | 'btc' | 'eth', { coin: 'USDT' | 'BTC' | 'ETH'; network: string; address: string }> = {
    usdt: { coin: 'USDT', network: 'USDT (TRC-20 / ERC-20)', address: 'TN9sYv7Q3R9vW4K8q1L5mB2P9zZ8X4c7' },
    btc: { coin: 'BTC', network: 'Bitcoin (Native SegWit)', address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh' },
    eth: { coin: 'ETH', network: 'Ethereum (ERC-20)', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
  };

  const isCryptoMethod = selectedMethod === 'usdt' || selectedMethod === 'btc' || selectedMethod === 'eth';

  // Quick preset deposit amounts
  const presetAmounts = [10, 25, 50, 100, 250];

  const handleDeposit = () => {
    const finalAmount = customAmount ? parseFloat(customAmount) : depositAmount;
    if (isNaN(finalAmount) || finalAmount <= 0) return;

    setIsDepositProcessing(true);
    setTimeout(() => {
      const ref =
        selectedMethod === 'bank_transfer' && bankTransferRef.trim()
          ? `wire_${bankTransferRef.trim()}`
          : isCryptoMethod
          ? `${selectedMethod}_tx_${Math.floor(100000 + Math.random() * 900000)}`
          : `${selectedMethod}_ref_${Math.floor(100000 + Math.random() * 900000)}`;
      const gatewayKey: 'stripe' | 'paystack' | 'flutterwave' | 'crypto' = isCryptoMethod
        ? 'crypto'
        : selectedMethod === 'bank_transfer'
        ? 'stripe'
        : selectedMethod;
      fundWallet(
        finalAmount,
        gatewayKey,
        selectedMethod === 'paystack' || selectedMethod === 'flutterwave'
          ? 'NGN'
          : isCryptoMethod
          ? cryptoAddresses[selectedMethod].coin
          : 'USD',
        ref
      );
      setIsDepositProcessing(false);
      setCustomAmount('');
      setBankTransferRef('');
      setPendingNotice(WAITING_PAYMENT_VERIFICATION_MESSAGE);
    }, 500);
  };

  const handleRefundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundOrderId.trim() || !refundReason.trim()) {
      addToast('error', 'Missing Details', 'Please select an order ID and enter a reason.');
      return;
    }
    submitRefundRequest(refundOrderId, refundReason);
    setPendingNotice(WAITING_PAYMENT_VERIFICATION_MESSAGE);
    setIsRefundModalOpen(false);
    setRefundReason('');
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawAddress.trim()) {
      addToast('error', 'Address Required', 'Please enter your destination wallet address or bank account.');
      return;
    }
    const success = requestWithdrawal(withdrawAmount, withdrawMethod, withdrawAddress);
    if (success) {
      setPendingNotice(WAITING_PAYMENT_VERIFICATION_MESSAGE);
      setIsWithdrawModalOpen(false);
      setWithdrawAddress('');
    }
  };

  const handleTransferReferralEarnings = () => {
    if (user.referralEarnings <= 0) {
      addToast('error', 'No Earnings', 'You have no referral earnings to transfer.');
      return;
    }
    const amount = user.referralEarnings;
    fundWallet(amount, 'stripe', 'USD', 'affiliate_payout_' + Date.now());
    setPendingNotice(WAITING_PAYMENT_VERIFICATION_MESSAGE);
  };

  const handleExportCSV = () => {
    const headers = 'ID,Type,Amount,Description,Status,Date,Reference\n';
    const rows = transactions
      .map(
        (t) =>
          `"${t.id}","${t.type}","${t.amount}","${t.description}","${t.status}","${t.timestamp}","${t.referenceId}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NumberNest_Transactions_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadReceipt = (tx: WalletTransaction) => {
    const receiptText = [
      '============================================',
      '        NUMBERNEST OFFICIAL RECEIPT         ',
      '============================================',
      `Receipt ID:      ${tx.referenceId}`,
      `Transaction ID:  ${tx.id}`,
      `Account Holder:  ${user.name} (${user.email})`,
      `Type:            ${tx.type.toUpperCase()}`,
      `Payment Method:  ${tx.paymentMethod || tx.gateway || 'Wallet Balance'}`,
      `Description:     ${tx.description}`,
      `Timestamp:       ${tx.timestamp}`,
      `Status:          ${tx.status.toUpperCase()}`,
      `Net Amount:      ${tx.amount > 0 ? '+' : '-'}$${Math.abs(tx.amount).toFixed(2)} USD`,
      '============================================',
      'Issued by NumberNest Global Telecom Ltd.',
    ].join('\n');
    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NumberNest_Receipt_${tx.referenceId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('success', 'Receipt Downloaded', `Saved NumberNest_Receipt_${tx.referenceId}.txt`);
  };

  const filteredTransactions = transactions.filter((t) => {
    if (activeTab === 'deposits') return t.type === 'deposit';
    if (activeTab === 'purchases') return t.type === 'purchase';
    if (activeTab === 'refunds') return t.type === 'refund';
    if (activeTab === 'withdrawals') return t.type === 'withdrawal';
    return true;
  });

  // Calculate statistics
  const totalDeposited = transactions
    .filter((t) => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSpent = transactions
    .filter((t) => t.type === 'purchase')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalRefunded = transactions
    .filter((t) => t.type === 'refund')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Wallet Balance Hero Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-indigo-950/40 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xl">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Available Wallet Balance
              </span>
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Backend Payment Verification</span>
              </div>
            </div>

            <div>
              <div className="text-4xl sm:text-5xl font-black font-mono text-white tabular-nums tracking-tight">
                ${user.walletBalance.toFixed(2)}
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Usable immediately across all 180+ countries and 1,500+ verification services.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setIsWithdrawModalOpen(true)}
                className="py-2 px-3.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors flex items-center gap-1.5"
              >
                <ArrowUpCircle className="w-3.5 h-3.5 text-indigo-400" />
                <span>Withdraw Funds</span>
              </button>
              <button
                onClick={() => setIsRefundModalOpen(true)}
                className="py-2 px-3.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-amber-400 transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Request Refund</span>
              </button>
              <button
                onClick={() => setIsBuyModalOpen(true)}
                className="py-2 px-3.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buy Number</span>
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/80 mt-6 grid grid-cols-3 gap-3">
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                Deposits
              </span>
              <div className="text-sm font-bold font-mono text-slate-200 tabular-nums">
                ${totalDeposited.toFixed(2)}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                Spent (OTPs)
              </span>
              <div className="text-sm font-bold font-mono text-slate-300 tabular-nums">
                ${totalSpent.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                  Affiliate
                </span>
                <button
                  type="button"
                  onClick={handleTransferReferralEarnings}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300"
                  title="Transfer to balance"
                >
                  Claim
                </button>
              </div>
              <div className="text-sm font-bold font-mono text-emerald-400 tabular-nums">
                ${user.referralEarnings.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Deposit Funds Quick Panel */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white">Deposit Funds to Wallet</h2>
              <p className="text-xs text-slate-400">Select payment gateway and amount to top up</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-indigo-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Backend Verification Required</span>
            </div>
          </div>

          {/* Gateway Selector: All 7 Payment Methods */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedMethod('paystack')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedMethod === 'paystack'
                  ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <CreditCard className="w-4 h-4 text-sky-400 mb-1" />
              <div className="font-semibold text-xs text-white">Paystack</div>
              <div className="text-[10px] text-slate-400">Cards / Bank / USSD</div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMethod('flutterwave')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedMethod === 'flutterwave'
                  ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <CreditCard className="w-4 h-4 text-amber-400 mb-1" />
              <div className="font-semibold text-xs text-white">Flutterwave</div>
              <div className="text-[10px] text-slate-400">MoMo / M-Pesa / Cards</div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMethod('stripe')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedMethod === 'stripe'
                  ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <CreditCard className="w-4 h-4 text-indigo-400 mb-1" />
              <div className="font-semibold text-xs text-white">Stripe</div>
              <div className="text-[10px] text-slate-400">Global Visa / MC / Apple Pay</div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMethod('usdt')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedMethod === 'usdt'
                  ? 'bg-emerald-600/10 border-emerald-500 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Coins className="w-4 h-4 text-emerald-400 mb-1" />
              <div className="font-semibold text-xs text-white">USDT</div>
              <div className="text-[10px] text-slate-400">TRC-20 / ERC-20</div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMethod('btc')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedMethod === 'btc'
                  ? 'bg-amber-600/10 border-amber-500 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Bitcoin className="w-4 h-4 text-amber-400 mb-1" />
              <div className="font-semibold text-xs text-white">Bitcoin</div>
              <div className="text-[10px] text-slate-400">On-Chain SegWit</div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMethod('eth')}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedMethod === 'eth'
                  ? 'bg-sky-600/10 border-sky-500 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Coins className="w-4 h-4 text-sky-400 mb-1" />
              <div className="font-semibold text-xs text-white">Ethereum</div>
              <div className="text-[10px] text-slate-400">ETH ERC-20 Mainnet</div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMethod('bank_transfer')}
              className={`col-span-2 p-3 rounded-xl border text-left transition-all ${
                selectedMethod === 'bank_transfer'
                  ? 'bg-purple-600/10 border-purple-500 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Building className="w-4 h-4 text-purple-400 mb-1" />
              <div className="font-semibold text-xs text-white">Manual Transfer</div>
              <div className="text-[10px] text-slate-400">SEPA / SWIFT / ACH Corporate Bank Wire</div>
            </button>
          </div>

          {/* Amount Presets */}
          <div className="space-y-3">
            <label className="block text-xs font-medium text-slate-300">Select Amount (USD)</label>
            <div className="grid grid-cols-5 gap-2">
              {presetAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setDepositAmount(amt);
                    setCustomAmount('');
                  }}
                  className={`py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                    depositAmount === amt && !customAmount
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>

            <div className="relative">
              <input
                type="number"
                min="1"
                placeholder="Or enter custom amount in USD..."
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Crypto Coin Address Selector */}
          {isCryptoMethod && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                  {cryptoAddresses[selectedMethod].network}
                </span>
                <span className="text-[11px] font-mono text-emerald-400">0% Platform Fee</span>
              </div>
              <div className="flex items-center justify-between gap-3 bg-slate-900/70 border border-slate-800/80 rounded-lg px-3 py-2 text-xs">
                <div className="font-mono text-slate-200 truncate">{cryptoAddresses[selectedMethod].address}</div>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      cryptoAddresses[selectedMethod].address,
                      `${cryptoAddresses[selectedMethod].coin} Deposit Address Copied`
                    )
                  }
                  className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-indigo-300 text-[11px] font-semibold shrink-0"
                >
                  Copy
                </button>
              </div>
            </div>
          )}

          {/* Manual Bank Wire Instructions */}
          {selectedMethod === 'bank_transfer' && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Manual Transfer Wire Instructions</span>
                <span className="font-mono text-[10px] text-purple-400">SEPA / SWIFT / ACH</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px] text-slate-300">
                <div className="bg-slate-900/70 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">IBAN / Account:</span>
                  <span>DE89 3704 0044 0532 0130 00</span>
                </div>
                <div className="bg-slate-900/70 p-2 rounded-lg border border-slate-800">
                  <span className="text-slate-500 block">BIC / SWIFT:</span>
                  <span>COBADEFFXXX · ClearJunction EU</span>
                </div>
              </div>
              <input
                type="text"
                value={bankTransferRef}
                onChange={(e) => setBankTransferRef(e.target.value)}
                placeholder="Enter wire reference ID (optional) for instant matching..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={handleDeposit}
            disabled={isDepositProcessing}
            className="w-full py-3 px-4 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 active:scale-[0.99]"
          >
            {isDepositProcessing ? (
              <span>{WAITING_PAYMENT_VERIFICATION_MESSAGE}</span>
            ) : (
              <span>
                Deposit ${customAmount ? parseFloat(customAmount) || 0 : depositAmount} via{' '}
                {selectedMethod === 'usdt'
                  ? 'USDT'
                  : selectedMethod === 'btc'
                  ? 'Bitcoin'
                  : selectedMethod === 'eth'
                  ? 'Ethereum'
                  : selectedMethod === 'bank_transfer'
                  ? 'Manual Transfer'
                  : selectedMethod.charAt(0).toUpperCase() + selectedMethod.slice(1)}
              </span>
            )}
          </button>

          {pendingNotice && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start justify-between gap-3 text-xs text-amber-200">
              <span>{pendingNotice}</span>
              <button
                type="button"
                onClick={() => setPendingNotice(null)}
                className="text-[11px] font-semibold text-amber-300 hover:text-white shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Wallet Statistics & Monthly Spending Graph / 7-Day Cashflow Chart + Refund Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">
                {chartView === 'monthly' ? 'Monthly Spending Graph' : '7-Day Wallet Cashflow & OTP Spend'}
              </h3>
              <p className="text-xs text-slate-400">
                {chartView === 'monthly'
                  ? '6-month wallet funding vs virtual number OTP spend'
                  : 'Daily deposits vs automated virtual number consumption'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setChartView('monthly')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    chartView === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('weekly')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    chartView === 'weekly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  7-Day
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span> Deposits
            </span>
            <span className="flex items-center gap-1.5 text-indigo-400">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500"></span> OTP Spend
            </span>
            <span className="text-slate-400 tabular-nums">Refunded: ${totalRefunded.toFixed(2)}</span>
          </div>

          <div className="pt-2">
            {chartView === 'monthly' ? (
              <svg viewBox="0 0 560 155" className="w-full h-40 overflow-visible">
                {MONTHLY_SPENDING_DATA.map((d, idx) => {
                  const x = idx * 90 + 22;
                  const depH = Math.min(115, (d.deposits / 210) * 115);
                  const spendH = Math.min(115, (d.spend / 210) * 115);
                  return (
                    <g key={d.month}>
                      <rect x={x} y={125 - depH} width="20" height={depH} rx="4" fill="#10b981" fillOpacity="0.85" />
                      <rect x={x + 24} y={125 - spendH} width="20" height={spendH} rx="4" fill="#6366f1" fillOpacity="0.9" />
                      <text x={x + 22} y="144" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                        {d.month}
                      </text>
                      <text x={x + 22} y="155" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">
                        ${d.spend.toFixed(0)}
                      </text>
                    </g>
                  );
                })}
                <line x1="10" y1="125" x2="550" y2="125" stroke="#1e293b" strokeWidth="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 560 150" className="w-full h-36 overflow-visible">
                {[
                  { day: 'Mon', dep: 45, spend: 18 },
                  { day: 'Tue', dep: 25, spend: 22 },
                  { day: 'Wed', dep: 100, spend: 34 },
                  { day: 'Thu', dep: 15, spend: 28 },
                  { day: 'Fri', dep: 75, spend: 41 },
                  { day: 'Sat', dep: 50, spend: 19 },
                  { day: 'Sun', dep: Math.max(25, Math.min(115, totalDeposited * 0.4)), spend: Math.max(12, Math.min(95, totalSpent * 1.5)) },
                ].map((d, idx) => {
                  const x = idx * 78 + 20;
                  const depH = Math.min(108, (d.dep / 120) * 108);
                  const spendH = Math.min(108, (d.spend / 120) * 108);
                  return (
                    <g key={d.day}>
                      <rect x={x} y={120 - depH} width="18" height={depH} rx="4" fill="#10b981" fillOpacity="0.85" />
                      <rect x={x + 22} y={120 - spendH} width="18" height={spendH} rx="4" fill="#6366f1" fillOpacity="0.9" />
                      <text x={x + 20} y="140" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">
                        {d.day}
                      </text>
                    </g>
                  );
                })}
                <line x1="10" y1="120" x2="550" y2="120" stroke="#1e293b" strokeWidth="1" />
              </svg>
            )}
          </div>
        </div>

        {/* Refund Requests Panel */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Refund Requests</h3>
              <p className="text-xs text-slate-400">Dispute failed carrier routes or unreceived OTPs</p>
            </div>
            <button
              type="button"
              onClick={() => setIsRefundModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
            >
              + New Request
            </button>
          </div>

          <div className="space-y-2.5 max-h-40 overflow-y-auto pr-1">
            {refundRequests.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No manual refund requests submitted.</p>
            ) : (
              refundRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-white">{req.orderId}</span>
                      <span className="font-mono text-emerald-400 tabular-nums">${req.amount.toFixed(2)}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{req.reason}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">{req.createdAt}</p>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded shrink-0 ${
                      req.status === 'approved'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : req.status === 'rejected'
                        ? 'bg-rose-500/15 text-rose-400'
                        : 'bg-amber-500/15 text-amber-400'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Transaction History Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">Financial Ledger & Statements</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Immutable record of wallet deposits, number purchases, 100% automatic refunds, and withdrawals.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              {(['all', 'deposits', 'purchases', 'refunds', 'withdrawals'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-1 px-3 rounded-lg text-xs font-medium capitalize transition-colors ${
                    activeTab === tab
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              onClick={handleExportCSV}
              className="py-2 px-3 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-800 text-xs font-medium text-slate-300 transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800 font-mono">
              <tr>
                <th className="py-3 px-5">Type</th>
                <th className="py-3 px-5">Description</th>
                <th className="py-3 px-5">Reference</th>
                <th className="py-3 px-5">Timestamp</th>
                <th className="py-3 px-5 text-right">Amount</th>
                <th className="py-3 px-5 text-right">Status</th>
                <th className="py-3 px-5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-5">
                    {tx.type === 'deposit' && (
                      <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                        <ArrowDownLeft className="w-3.5 h-3.5" /> Deposit
                      </span>
                    )}
                    {tx.type === 'purchase' && (
                      <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" /> Purchase
                      </span>
                    )}
                    {tx.type === 'refund' && (
                      <span className="flex items-center gap-1.5 text-indigo-400 font-semibold">
                        <RotateCcw className="w-3.5 h-3.5" /> 100% Refund
                      </span>
                    )}
                    {tx.type === 'withdrawal' && (
                      <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                        <ArrowUpCircle className="w-3.5 h-3.5" /> Withdrawal
                      </span>
                    )}
                    {tx.type === 'referral_bonus' && (
                      <span className="flex items-center gap-1.5 text-purple-400 font-semibold">
                        <Coins className="w-3.5 h-3.5" /> Commission
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-5 font-medium text-slate-200">{tx.description}</td>
                  <td className="py-3 px-5 font-mono text-slate-500">{tx.referenceId}</td>
                  <td className="py-3 px-5 text-slate-400 whitespace-nowrap">{tx.timestamp}</td>
                  <td
                    className={`py-3 px-5 text-right font-mono font-bold tabular-nums ${
                      tx.amount > 0 ? 'text-emerald-400' : 'text-slate-300'
                    }`}
                  >
                    {tx.amount > 0 ? `+$${tx.amount.toFixed(2)}` : `-$${Math.abs(tx.amount).toFixed(2)}`}
                  </td>
                  <td className="py-3 px-5 text-right">
                    <span className="text-[11px] font-semibold text-emerald-400 inline-flex items-center justify-end gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {tx.status}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleDownloadReceipt(tx)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
                        title="Download receipt (.txt)"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedTxForReceipt(tx)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="View / Print receipt"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Withdrawal Modal */}
      {isWithdrawModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <button
              onClick={() => setIsWithdrawModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">Request Withdrawal</h3>
            <p className="text-xs text-slate-400 mb-4">
              Withdraw unused balance or affiliate earnings directly to your external wallet or bank.
            </p>

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Amount (USD)</label>
                <input
                  type="number"
                  min="5"
                  max={user.walletBalance}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
                <p className="text-[11px] text-slate-500 mt-1 font-mono">
                  Available: ${user.walletBalance.toFixed(2)}
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Payout Method</label>
                <select
                  value={withdrawMethod}
                  onChange={(e) => setWithdrawMethod(e.target.value as typeof withdrawMethod)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="USDT (TRC-20)">USDT (TRC-20) · Instant (~15s confirmation)</option>
                  <option value="Bitcoin">Bitcoin (On-Chain SegWit)</option>
                  <option value="Ethereum">Ethereum (ERC-20)</option>
                  <option value="Bank Wire">International Bank Wire (SWIFT / IBAN)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {withdrawMethod === 'Bank Wire' ? 'IBAN / Account Number' : 'Destination Wallet Address'}
                </label>
                <input
                  type="text"
                  required
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  placeholder={withdrawMethod === 'Bank Wire' ? 'GB29 NWBK 6016 1331 9268 19' : 'TXYZ... / 0x... / bc1...'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsWithdrawModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors"
                >
                  Confirm Withdrawal (${withdrawAmount})
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transaction Receipt Modal */}
      {selectedTxForReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <button
              onClick={() => setSelectedTxForReceipt(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pt-2">
              <div className="w-10 h-10 mx-auto rounded-full bg-indigo-600/10 border border-indigo-600/20 flex items-center justify-center text-indigo-400 mb-2">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Payment Receipt</h3>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5">{selectedTxForReceipt.referenceId}</p>
            </div>

            <div className="bg-slate-950 rounded-xl p-3 border border-slate-800/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction Type:</span>
                <span className="font-semibold text-white capitalize">{selectedTxForReceipt.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Description:</span>
                <span className="font-medium text-slate-300 text-right max-w-[180px] truncate">{selectedTxForReceipt.description}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Timestamp:</span>
                <span className="text-slate-300 font-mono">{selectedTxForReceipt.timestamp}</span>
              </div>
              <div className="border-t border-slate-800 pt-2 flex justify-between font-bold">
                <span className="text-slate-300">Net Amount:</span>
                <span className={`font-mono tabular-nums ${selectedTxForReceipt.amount > 0 ? 'text-emerald-400' : 'text-white'}`}>
                  ${Math.abs(selectedTxForReceipt.amount).toFixed(2)} USD
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleDownloadReceipt(selectedTxForReceipt)}
                className="flex-1 py-2.5 rounded-xl font-semibold text-xs text-slate-200 bg-slate-800 hover:bg-slate-700 flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-indigo-400" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  setSelectedTxForReceipt(null);
                }}
                className="flex-1 py-2.5 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Refund Request Modal */}
      {isRefundModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <button
              onClick={() => setIsRefundModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-1">Submit Refund Request</h3>
            <p className="text-xs text-slate-400 mb-4">
              Orders without delivered SMS qualify for automatic 100% credit back to your wallet.
            </p>

            <form onSubmit={handleRefundSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Order ID</label>
                <select
                  value={refundOrderId}
                  onChange={(e) => setRefundOrderId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
                >
                  {orders.map((ord) => (
                    <option key={ord.id} value={ord.orderId}>
                      {ord.orderId} · {ord.service.name} ({ord.phoneNumber}) · ${ord.price.toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Reason for Refund</label>
                <textarea
                  rows={3}
                  required
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="e.g. Verification code expired before login attempt or carrier blocked sender..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsRefundModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors"
                >
                  Submit Refund Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
