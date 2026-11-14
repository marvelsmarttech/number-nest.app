import React, { useState } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import { useApp } from '../../../context/AppContext';
import {
  FileText,
  Save,
  Plus,
  Trash2,
  Star,
  Globe,
  HelpCircle,
  MessageSquareQuote,
  PhoneCall,
} from 'lucide-react';

type CmsTab = 'homepage' | 'blog' | 'faq' | 'testimonials' | 'contact' | 'seo';

export const AdminCmsSection: React.FC = () => {
  const { cmsConfig, updateCmsConfig, addTestimonial, deleteTestimonial, addBlogPost, deleteBlogPost } = useAdmin();
  const { faqs, addFaq, updateFaq, removeFaq } = useApp();

  const [tab, setTab] = useState<CmsTab>('homepage');

  // Homepage
  const [headline, setHeadline] = useState(cmsConfig.homepageHeadline);
  const [subheadline, setSubheadline] = useState(cmsConfig.homepageSubheadline);
  const [banner, setBanner] = useState(cmsConfig.announcementBanner);
  const [bannerActive, setBannerActive] = useState(cmsConfig.announcementActive);

  // Contact
  const [contactEmail, setContactEmail] = useState(cmsConfig.contactEmail);
  const [supportPhone, setSupportPhone] = useState(cmsConfig.supportPhone);
  const [officeAddress, setOfficeAddress] = useState(cmsConfig.officeAddress);

  // SEO
  const [seoTitle, setSeoTitle] = useState(cmsConfig.seoTitle);
  const [seoDesc, setSeoDesc] = useState(cmsConfig.seoDescription);
  const [seoKeywords, setSeoKeywords] = useState(cmsConfig.seoKeywords);
  const [ogImageUrl, setOgImageUrl] = useState(cmsConfig.ogImageUrl);

  // New Blog
  const [blogTitle, setBlogTitle] = useState('');
  const [blogCat, setBlogCat] = useState('Engineering');
  const [blogStatus, setBlogStatus] = useState<'published' | 'draft'>('published');
  const [blogExcerpt, setBlogExcerpt] = useState('');

  // New FAQ
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  // New Testimonial
  const [tAuthor, setTAuthor] = useState('');
  const [tRole, setTRole] = useState('');
  const [tCompany, setTCompany] = useState('');
  const [tQuote, setTQuote] = useState('');

  return (
    <div className="space-y-6">
      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'homepage', label: 'Homepage Management', icon: FileText },
            { key: 'blog', label: 'Blog Management', icon: FileText },
            { key: 'faq', label: 'FAQ Management', icon: HelpCircle },
            { key: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
            { key: 'contact', label: 'Contact Information', icon: PhoneCall },
            { key: 'seo', label: 'SEO Settings', icon: Globe },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                tab === item.key
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Homepage Management */}
      {tab === 'homepage' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCmsConfig({
              homepageHeadline: headline,
              homepageSubheadline: subheadline,
              announcementBanner: banner,
              announcementActive: bannerActive,
            });
          }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs"
        >
          <h3 className="text-sm font-bold text-white">Storefront Hero & Announcement Banner</h3>
          <div>
            <label className="block text-slate-400 mb-1">Hero Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Hero Subheadline</label>
            <textarea
              rows={3}
              value={subheadline}
              onChange={(e) => setSubheadline(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Top Status Announcement</label>
            <input
              type="text"
              value={banner}
              onChange={(e) => setBanner(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <label className="flex items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={bannerActive}
              onChange={(e) => setBannerActive(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-indigo-600"
            />
            <span>Display announcement banner on homepage</span>
          </label>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save Homepage Copy
          </button>
        </form>
      )}

      {/* Blog Management */}
      {tab === 'blog' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!blogTitle.trim()) return;
              addBlogPost({
                title: blogTitle.trim(),
                slug: blogTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                category: blogCat,
                author: 'Marcus Vance',
                status: blogStatus,
                publishedAt: 'Nov 13, 2026',
                excerpt: blogExcerpt.trim() || 'Technical release update from NumberNest Engineering.',
              });
              setBlogTitle('');
              setBlogExcerpt('');
            }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs"
          >
            <h3 className="text-sm font-bold text-white">Publish Engineering Blog Post</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={blogTitle}
                onChange={(e) => setBlogTitle(e.target.value)}
                placeholder="Article title..."
                className="sm:col-span-2 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
              />
              <select
                value={blogCat}
                onChange={(e) => setBlogCat(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Engineering">Engineering</option>
                <option value="Developer Guide">Developer Guide</option>
                <option value="Operations">Operations</option>
              </select>
              <select
                value={blogStatus}
                onChange={(e) => setBlogStatus(e.target.value as 'published' | 'draft')}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={blogExcerpt}
                onChange={(e) => setBlogExcerpt(e.target.value)}
                placeholder="Short SEO excerpt..."
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-white inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Save Post
              </button>
            </div>
          </form>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800/70">
            {cmsConfig.blogPosts.map((b) => (
              <div key={b.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{b.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                        b.status === 'published'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    /{b.slug} · {b.category} · {b.author} · {b.publishedAt}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteBlogPost(b.id)}
                  className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQ Management */}
      {tab === 'faq' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!faqQ.trim() || !faqA.trim()) return;
              addFaq(faqQ.trim(), faqA.trim());
              setFaqQ('');
              setFaqA('');
            }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs"
          >
            <h3 className="text-sm font-bold text-white">Add Live Storefront FAQ ({faqs.length})</h3>
            <input
              type="text"
              required
              value={faqQ}
              onChange={(e) => setFaqQ(e.target.value)}
              placeholder="Question..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            />
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={faqA}
                onChange={(e) => setFaqA(e.target.value)}
                placeholder="Answer..."
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-white inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </button>
            </div>
          </form>

          <div className="space-y-2.5">
            {faqs.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-start justify-between gap-4 text-xs"
              >
                <div className="space-y-1 flex-1">
                  <input
                    type="text"
                    value={item.q}
                    onChange={(e) => updateFaq(idx, e.target.value, item.a)}
                    className="w-full bg-transparent font-bold text-white focus:outline-none focus:text-indigo-300"
                  />
                  <textarea
                    rows={2}
                    value={item.a}
                    onChange={(e) => updateFaq(idx, item.q, e.target.value)}
                    className="w-full bg-transparent text-slate-400 focus:outline-none focus:text-slate-200 resize-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Testimonials */}
      {tab === 'testimonials' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!tAuthor.trim() || !tQuote.trim()) return;
              addTestimonial({
                author: tAuthor.trim(),
                role: tRole.trim() || 'Engineering Lead',
                company: tCompany.trim() || 'Enterprise Client',
                quote: tQuote.trim(),
                rating: 5,
                featured: true,
              });
              setTAuthor('');
              setTRole('');
              setTCompany('');
              setTQuote('');
            }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs"
          >
            <h3 className="text-sm font-bold text-white">Add Customer Testimonial</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={tAuthor}
                onChange={(e) => setTAuthor(e.target.value)}
                placeholder="Customer Name"
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
              <input
                type="text"
                value={tRole}
                onChange={(e) => setTRole(e.target.value)}
                placeholder="Job Title"
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
              <input
                type="text"
                value={tCompany}
                onChange={(e) => setTCompany(e.target.value)}
                placeholder="Company"
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={tQuote}
                onChange={(e) => setTQuote(e.target.value)}
                placeholder="Customer quote..."
                className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-white inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {cmsConfig.testimonials.map((t) => (
              <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTestimonial(t.id)}
                    className="text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-slate-300 italic">"{t.quote}"</p>
                <div>
                  <div className="font-bold text-white">{t.author}</div>
                  <div className="text-[11px] text-slate-400">{t.role} · {t.company}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact Information */}
      {tab === 'contact' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCmsConfig({
              contactEmail,
              supportPhone,
              officeAddress,
            });
          }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs"
        >
          <h3 className="text-sm font-bold text-white">Corporate Contact Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">Enterprise Support Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">24/7 NOC Hotline</label>
              <input
                type="text"
                value={supportPhone}
                onChange={(e) => setSupportPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Registered Headquarters</label>
            <input
              type="text"
              value={officeAddress}
              onChange={(e) => setOfficeAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save Contact Info
          </button>
        </form>
      )}

      {/* SEO Settings */}
      {tab === 'seo' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCmsConfig({
              seoTitle,
              seoDescription: seoDesc,
              seoKeywords: seoKeywords,
              ogImageUrl,
            });
          }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs"
        >
          <h3 className="text-sm font-bold text-white">Global Meta & OpenGraph SEO Settings</h3>
          <div>
            <label className="block text-slate-400 mb-1">Meta Title Tag</label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Meta Description</label>
            <textarea
              rows={2}
              value={seoDesc}
              onChange={(e) => setSeoDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">SEO Keywords</label>
              <input
                type="text"
                value={seoKeywords}
                onChange={(e) => setSeoKeywords(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">OpenGraph Social Image URL</label>
              <input
                type="text"
                value={ogImageUrl}
                onChange={(e) => setOgImageUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Update SEO Metadata
          </button>
        </form>
      )}
    </div>
  );
};
