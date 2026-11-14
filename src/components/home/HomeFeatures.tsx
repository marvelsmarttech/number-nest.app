import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BLOG_POSTS, FAQS_DATA } from '../../data/mockData';
import {
  ShieldCheck,
  Zap,
  Globe2,
  Smartphone,
  RotateCcw,
  ChevronDown,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export const HomeFeatures: React.FC = () => {
  const { setCurrentView, setIsBuyModalOpen } = useApp();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const testimonials = [
    {
      name: 'Julian Mercer',
      role: 'Staff QA Engineer',
      company: 'Krypton Pay Global',
      content:
        'We run over 1,200 sign-up flow checks every single night. NumberNest delivers verification OTPs in under 3 seconds over persistent WebSockets with a 99.8% pass rate.',
    },
    {
      name: 'Amara Okafor',
      role: 'Head of Growth Operations',
      company: 'Aura Social Media Agency',
      content:
        'Managing hundreds of client WhatsApp and TikTok business accounts requires clean non-VoIP numbers. The auto-refund guarantee gives us complete confidence: if an SMS ever fails, our wallet is credited immediately.',
    },
    {
      name: 'David Lindholm',
      role: 'Founder & Telecom Researcher',
      company: 'IdentitySafe Labs',
      content:
        'The Android app simulator and real Flutter application match the speed of modern mobile banking. Fast, private, and zero spam leaked to our personal SIMs.',
    },
  ];

  return (
    <div className="space-y-20 py-16">
      {/* 1. How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400">
            <span>Streamlined 3-Step Verification</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            How verification works on NumberNest
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Get your verification code delivered in under 10 seconds with zero technical hurdles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold font-mono text-sm">
              01
            </div>
            <h3 className="text-base font-bold text-white">Select Country & Service</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Choose from 180+ sovereign countries and over 1,500 target applications (WhatsApp, Telegram, Facebook, Google, Binance, and more).
            </p>
          </div>

          <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold font-mono text-sm">
              02
            </div>
            <h3 className="text-base font-bold text-white">Paste Number in App</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your dedicated mobile number is allocated instantly. Enter it into your desired service's phone verification field.
            </p>
          </div>

          <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-emerald-400 font-bold font-mono text-sm">
              03
            </div>
            <h3 className="text-base font-bold text-white">Instant OTP Arrival</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              The SMS code appears live on your screen in 2 to 5 seconds. One-tap copy the OTP code and complete verification smoothly.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Core Capabilities Bento Grid (Section 2 from PRD) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <span>Engineered for Maximum Delivery Rates</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Why leading teams choose NumberNest
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Enterprise-grade telecom infrastructure built to eliminate verification failures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Bento Card 1: 100% Auto-Refund (Large) */}
          <div className="md:col-span-7 bg-gradient-to-br from-slate-900 to-indigo-950/40 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-800/60 flex items-center justify-center text-emerald-400">
                <RotateCcw className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-white">Zero-Risk 100% Instant Auto-Refund Policy</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                You never pay for a failed verification. If a third-party app delays sending your SMS within the 20-minute window, releasing the number immediately restores 100% of the funds back to your wallet with zero deduction.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" /> Zero Hidden Fees
              </span>
              <span>Automated Balance Restitution</span>
            </div>
          </div>

          {/* Bento Card 2: Ultra Low Latency */}
          <div className="md:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-950/60 border border-indigo-800/60 flex items-center justify-center text-indigo-400">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-white">Sub-3-Second Delivery</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                By maintaining direct SS7 interconnects into local tier-1 cellular operators, SMS payloads bypass spam filtering queues and reach your browser via WebSockets instantly.
              </p>
            </div>
            <div className="text-2xl font-black font-mono text-white tabular-nums">
              2.4s <span className="text-xs font-normal text-slate-400 font-sans">average latency</span>
            </div>
          </div>

          {/* Bento Card 3: Dedicated Non-VoIP SIMs */}
          <div className="md:col-span-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-950/60 border border-purple-800/60 flex items-center justify-center text-purple-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Dedicated Non-VoIP SIMs</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Verified carrier-grade mobile lines accepted by strict platforms including WhatsApp, Telegram, Google, Facebook, and Binance.
            </p>
            <button
              onClick={() => setCurrentView('services')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              <span>Browse Supported Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bento Card 4: Android Mobile Native */}
          <div className="md:col-span-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-sky-950/60 border border-sky-800/60 flex items-center justify-center text-sky-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Native Android App (Flutter)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Biometric fingerprint unlock, FCM push notifications, and 1-tap clipboard copying on your physical smartphone.
            </p>
            <button
              onClick={() => setCurrentView('android-app')}
              className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
            >
              <span>Launch App Simulator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bento Card 5: Global Sovereign Routes */}
          <div className="md:col-span-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-amber-950/60 border border-amber-800/60 flex items-center justify-center text-amber-400">
              <Globe2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">180+ Sovereign Nations</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Physical non-VoIP SIM pools distributed across the US, UK, Germany, Brazil, India, Nigeria, Japan, and 170+ other regions.
            </p>
            <button
              onClick={() => setCurrentView('countries')}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
            >
              <span>Browse All Countries</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Customer Testimonials & Attributable Proof (§1.H) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Trusted by engineers, growth teams, and enterprise founders
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Real production verification numbers at scale.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="p-6 bg-slate-900/70 border border-slate-800 rounded-2xl flex flex-col justify-between space-y-4"
            >
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                "{t.content}"
              </p>
              <div className="pt-4 border-t border-slate-800/80">
                <div className="text-xs font-bold text-white">{t.name}</div>
                <div className="text-[11px] text-indigo-400">{t.role}</div>
                <div className="text-[11px] text-slate-500">{t.company}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Engineering Blog Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Latest Engineering & Telecom Insights</h2>
            <p className="text-xs text-slate-400">Technical deep-dives on SMS routing, carrier failover, and digital privacy</p>
          </div>
          <button
            onClick={() => setCurrentView('blog')}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            <span>Read All Articles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <div
              key={post.id}
              onClick={() => setCurrentView('blog')}
              className="p-5 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl cursor-pointer transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[11px] text-indigo-400 font-medium">
                  <span>{post.category}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-400">{post.readTime}</span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors leading-snug">
                  {post.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
                <span>{post.author}</span>
                <span>{post.date}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Frequently Asked Questions Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Everything you need to know about purchasing virtual numbers and receiving OTPs.
          </p>
        </div>

        <div className="space-y-3 pt-4">
          {FAQS_DATA.map((faq, i) => {
            const isOpen = openFaqIndex === i;
            return (
              <div
                key={faq.q}
                className="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-semibold text-xs sm:text-sm text-white hover:text-indigo-300 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-indigo-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Final Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-950 border border-indigo-500/30 rounded-3xl text-center space-y-6 shadow-2xl">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Ready to verify your accounts with zero friction?
          </h2>
          <p className="text-xs sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Activate a virtual phone number from 180+ countries in under 5 seconds. Guaranteed code delivery or 100% instant refund.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setIsBuyModalOpen(true)}
              className="py-3 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-indigo-600/25 transition-all"
            >
              Get Your First Number
            </button>
            <button
              onClick={() => setCurrentView('countries')}
              className="py-3 px-5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs sm:text-sm rounded-xl transition-all"
            >
              Browse Countries & Rates
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
