import React, { useState } from 'react';
import { BLOG_POSTS } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { BookOpen, ArrowLeft, Clock, Calendar, User, Share2 } from 'lucide-react';

export const BlogView: React.FC = () => {
  const { setCurrentView, copyToClipboard } = useApp();
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const selectedPost = BLOG_POSTS.find((p) => p.id === selectedPostId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {selectedPost ? (
        <div className="max-w-3xl mx-auto space-y-6">
          <button
            onClick={() => setSelectedPostId(null)}
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </button>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400">
              <span>{selectedPost.category}</span>
              <span className="text-slate-600">·</span>
              <span>{selectedPost.readTime}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {selectedPost.title}
            </h1>

            <div className="flex items-center justify-between py-4 border-y border-slate-800 text-xs text-slate-400">
              <div className="flex items-center gap-3">
                <span className="text-white font-medium">{selectedPost.author}</span>
                <span>·</span>
                <span>{selectedPost.date}</span>
              </div>
              <button
                onClick={() => copyToClipboard(window.location.href, 'Article link copied')}
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>

          <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-4">
            <p className="text-base text-slate-200 leading-relaxed font-medium">
              {selectedPost.excerpt}
            </p>

            <h3 className="text-lg font-bold text-white pt-4">1. The Problem with Public & Shared Numbers</h3>
            <p>
              When managing verification workflows or multi-region accounts across platforms like WhatsApp, Telegram, or Google, using free public inbox numbers inevitably leads to "Number Already Registered" exceptions, aggressive rate limiting, or outright account bans. These public numbers are shared across tens of thousands of users and blacklisted by carrier databases.
            </p>

            <h3 className="text-lg font-bold text-white pt-4">2. Direct Carrier Routing & Non-VoIP Compliance</h3>
            <p>
              Platforms distinguish between virtual VoIP ranges (which are frequently flagged or rejected) and real mobile SIM subscribers. NumberNest provisions physical mobile allocation lines through local tier-1 cellular operators. This guarantees that whether you verify an account in the United States, Germany, or Nigeria, the receiving network treats the SMS routing as an authentic mobile customer.
            </p>

            <h3 className="text-lg font-bold text-white pt-4">3. Real-Time Live Inbox & OTP Detection</h3>
            <p>
              As soon as the carrier switch routes your verification message, the payload arrives directly in your Live SMS Inbox with automatic OTP highlighting and one-click copy. If a message does not arrive before your rental window expires, your balance is protected by our automatic refund guarantee.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="border-b border-slate-800 pb-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-1">
              <BookOpen className="w-4 h-4" />
              <span>Engineering & Privacy Journal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Telecom Engineering, Security & Tutorials
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Guides for developers, security researchers, and growth teams on SMS verification at global scale.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BLOG_POSTS.map((post) => (
              <div
                key={post.id}
                onClick={() => setSelectedPostId(post.id)}
                className="p-6 bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl cursor-pointer transition-all flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[11px] text-indigo-400 font-medium">
                    <span>{post.category}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400">{post.readTime}</span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors leading-snug">
                    {post.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{post.author}</span>
                  <span>{post.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
