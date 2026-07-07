'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import PublicationsShowcase from '@/components/PublicationsShowcase';
import { usePageContent, useGlobalSettings, useGlobalBackend } from '@global/global-backend-next';
import { DynamicRenderer, SchemaScript, AnalyticsScripts } from '@global/global-backend-next';

/* ── HTML decoder / rendering helper ─────────────────────── */
function html(value: any) {
  if (!value) return null;
  let str = String(value);
  
  if (str.includes('&lt;') || str.includes('&gt;') || str.includes('&amp;') || str.includes('&nbsp;')) {
    if (typeof window !== 'undefined') {
      const txt = document.createElement('textarea');
      txt.innerHTML = str;
      str = txt.value;
    }
  }
  return <span dangerouslySetInnerHTML={{ __html: str }} />;
}

/* ── FAQ Component ───────────────────────────────────────── */
function FAQItem({ item }: { item: any }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-lg bg-white overflow-hidden mb-3">
      <button 
        className="w-full flex items-center justify-between p-4 bg-transparent border-none text-left font-bold text-gray-800 hover:bg-gray-50 cursor-pointer"
        onClick={() => setOpen(!open)}
      >
        <span>{item.question}</span>
        <span className="text-xl text-gray-500">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="p-4 border-t border-gray-100 text-gray-600 text-sm leading-relaxed">
          {html(item.answer)}
        </div>
      )}
    </div>
  );
}

/* ── FAQ Ask Question Form ── */
function FAQAskForm() {
  const [question, setQuestion] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setStatus('submitting');
    try {
      const res = await fetch('/api/faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      if (res.ok) {
        setStatus('success');
        setQuestion('');
        setTimeout(() => setStatus('idle'), 4000);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="mt-12 bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-xs max-w-2xl mx-auto space-y-4">
      <div className="text-center space-y-1.5">
        <h3 className="text-lg font-bold text-slate-800">Still have questions?</h3>
        <p className="text-slate-500 text-xs md:text-sm">Ask your own question and our medical experts will answer it.</p>
      </div>

      {status === 'success' ? (
        <div className="text-center py-4 bg-teal-50 border border-teal-100 rounded-xl text-teal-805 space-y-1 animate-in fade-in duration-200">
          <p className="font-bold text-sm">🎉 Question Submitted Successfully!</p>
          <p className="text-xs text-teal-605">Our team has been notified. We will answer your question shortly!</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your question here (e.g., What are the main benefits of daily walking?)..."
              required
              rows={3}
              maxLength={500}
              className="w-full border border-slate-200 rounded-xl p-3.5 pr-12 text-sm outline-none focus:border-teal-500 text-slate-800 resize-none transition-colors"
            />
          </div>
          {status === 'error' && (
            <p className="text-red-500 text-xs font-semibold text-center">
              ⚠️ Failed to submit question. Please try again.
            </p>
          )}
          <button
            type="submit"
            disabled={status === 'submitting' || !question.trim()}
            className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 disabled:from-slate-200 disabled:to-slate-350 disabled:cursor-not-allowed text-white font-extrabold py-3 rounded-xl text-sm transition-all duration-200 shadow-md shadow-teal-500/10 cursor-pointer"
          >
            {status === 'submitting' ? 'Submitting Question...' : 'Submit Question'}
          </button>
        </form>
      )}
    </div>
  );
}

/* ── Custom mapping matching backend visual builder sections ── */
const customComponents = {
  hero: ({ content, settings }: any) => {
    return (
      <div 
        className="relative py-28 px-6 text-center text-white min-h-[400px] flex items-center justify-center bg-cover bg-center"
        style={{
          backgroundImage: content.backgroundImage ? `url(${content.backgroundImage})` : 'linear-gradient(135deg,#667eea 0%,#764ba2 100%)',
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="absolute inset-0 z-1 bg-black" style={{ opacity: content.overlayOpacity ?? 0.5 }} />
        <div className="relative z-2 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">{content.heading}</h1>
          {content.subheading && <p className="text-xl mb-6 opacity-90">{content.subheading}</p>}
          {content.description && <p className="text-base opacity-80 mb-8 leading-relaxed">{content.description}</p>}
          <div className="flex gap-4 justify-center">
            {content.buttonText && <a href={content.buttonUrl || '#'} className="inline-block px-8 py-3 bg-white text-gray-900 rounded-full font-bold text-sm hover:scale-105 transition-transform">{content.buttonText}</a>}
            {content.buttonText2 && <a href={content.buttonUrl2 || '#'} className="inline-block px-8 py-3 border-2 border-white text-white rounded-full font-bold text-sm hover:scale-105 transition-transform">{content.buttonText2}</a>}
          </div>
        </div>
      </div>
    );
  },

  about: ({ content, settings }: any) => {
    return (
      <div 
        className="py-20 px-6 bg-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className={`max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center ${content.imagePosition === 'left' ? 'md:flex-row-reverse' : ''}`}>
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6">{content.heading || 'About Us'}</h2>
            <div className="text-gray-600 leading-relaxed text-base">{html(content.content)}</div>
          </div>
          {content.image ? (
            <img src={content.image} alt={content.imageAlt || 'About'} className="w-full rounded-xl shadow-lg" />
          ) : (
            <div className="h-[250px] border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center text-gray-400">🖼️ Image Placeholder</div>
          )}
        </div>
      </div>
    );
  },

  services: ({ content, settings }: any) => {
    return (
      <div 
        className="py-20 px-6 bg-gray-50"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <PublicationsShowcase heading={content.heading} subheading={content.subheading} />
      </div>
    );
  },

  blogs: ({ content, settings }: any) => {
    return (
      <div 
        className="py-20 px-6 bg-gray-50"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">{content.heading || 'Latest Blog Posts'}</h2>
            {content.subheading && <p className="text-gray-500 text-lg">{content.subheading}</p>}
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {(content.items || []).map((post: any, i: number) => {
              const featImage = post.featuredImage?.secureUrl || post.featuredImage?.url || 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80';
              return (
                <article key={i} className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm flex flex-col h-full hover:shadow-md transition-shadow duration-300">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                    <img 
                      src={featImage} 
                      alt={post.title} 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" 
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      {post.categories?.map((cat: any, cIdx: number) => (
                        <span key={cIdx} className="px-2 py-0.5 bg-teal-50 text-teal-700 text-[10px] font-bold rounded uppercase tracking-wider">
                          {cat.name}
                        </span>
                      ))}
                      <time className="text-[11px] text-gray-400 ml-auto">
                        {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                      </time>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                      <a href={`/blogs/${post.slug}`} className="hover:text-teal-600 transition-colors">
                        {post.title}
                      </a>
                    </h3>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <div className="mt-auto pt-4 border-t border-gray-50 flex items-center">
                      <a href={`/blogs/${post.slug}`} className="text-teal-600 hover:text-teal-700 font-bold text-sm flex items-center gap-1">
                        Read Article <span>→</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    );
  },

  features: ({ content, settings }: any) => {
    return (
      <div 
        className="py-20 px-6 bg-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">{content.heading}</h2>
            {content.subheading && <p className="text-gray-500 text-lg">{html(content.subheading)}</p>}
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {(content.items || []).map((item: any, i: number) => (
              <div key={i} className="flex gap-4">
                <div className="text-2xl bg-indigo-50 text-indigo-600 w-12 h-12 flex items-center justify-center rounded-full shrink-0">{item.icon || '✓'}</div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{html(item.description)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },

  cta: ({ content, settings }: any) => {
    return (
      <div 
        className="relative py-20 px-6 text-center text-white bg-indigo-600"
        style={{
          backgroundImage: content.backgroundImage ? `url(${content.backgroundImage})` : undefined,
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-2 max-w-2xl mx-auto">
          <h2 className="text-3xl font-extrabold mb-4">{content.heading}</h2>
          <p className="text-lg mb-8 opacity-90">{html(content.description)}</p>
          <div className="flex gap-4 justify-center">
            {content.buttonText && <a href={content.buttonUrl || '#'} className="inline-block px-8 py-3 bg-white text-indigo-600 rounded-full font-bold text-sm hover:scale-105 transition-transform">{content.buttonText}</a>}
            {content.buttonText2 && <a href={content.buttonUrl2 || '#'} className="inline-block px-8 py-3 border-2 border-white text-white rounded-full font-bold text-sm hover:scale-105 transition-transform">{content.buttonText2}</a>}
          </div>
        </div>
      </div>
    );
  },

  testimonials: ({ content, settings }: any) => {
    return (
      <div 
        className="py-20 px-6 bg-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-3xl font-extrabold text-gray-900 mb-12">{content.heading}</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {(content.items || []).map((item: any, i: number) => (
              <div key={i} className="bg-gray-50 p-8 rounded-xl border border-gray-100 shadow-sm">
                <div className="text-yellow-500 text-lg mb-4">{'★'.repeat(item.rating || 5)}</div>
                <p className="text-gray-600 italic leading-relaxed mb-6">"{html(item.content)}"</p>
                <div className="flex items-center gap-3">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-bold">{item.name?.[0]}</div>
                  )}
                  <div>
                    <strong className="block text-gray-800 text-sm">{item.name}</strong>
                    <span className="block text-gray-500 text-xs">{item.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },

  faq: ({ content, settings }: any) => {
    return (
      <div 
        className="py-20 px-6 bg-gray-50"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">{content.heading}</h2>
            {content.subheading && <p className="text-gray-500 text-lg">{content.subheading}</p>}
          </div>
          <div className="flex flex-col gap-2">
            {(content.items || []).map((item: any, i: number) => (
              <FAQItem key={i} item={item} />
            ))}
          </div>
          {/* Ask a Question Form */}
          <FAQAskForm />
        </div>
      </div>
    );
  },

  gallery: ({ content, settings }: any) => {
    const colsMap: any = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };
    return (
      <div 
        className="py-20 px-6 bg-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-3xl font-extrabold text-gray-900 mb-12">{content.heading}</h2>
          <div className={`grid gap-4 ${colsMap[content.columns || 3] || 'grid-cols-3'}`}>
            {(content.items || []).map((item: any, i: number) => (
              <div key={i} className="relative rounded-lg overflow-hidden aspect-[4/3] group">
                {item.image ? (
                  <img src={item.image} alt={item.alt || ''} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">📷</div>
                )}
                {item.caption && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.caption}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },

  statistics: ({ content, settings }: any) => {
    return (
      <div 
        className="py-14 px-6 bg-indigo-600 text-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {(content.items || []).map((item: any, i: number) => (
            <div key={i}>
              {item.icon && <div className="text-3xl mb-2">{item.icon}</div>}
              <div className="text-4xl font-extrabold mb-1">{item.number}</div>
              <div className="text-sm opacity-90">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  },

  team: ({ content, settings }: any) => {
    return (
      <div 
        className="py-20 px-6 bg-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">{content.heading}</h2>
            {content.subheading && <p className="text-gray-500 text-lg">{content.subheading}</p>}
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {(content.items || []).map((item: any, i: number) => (
              <div key={i} className="bg-white rounded-xl border border-gray-150 overflow-hidden text-center shadow-sm">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full aspect-square object-cover" />
                ) : (
                  <div className="w-full aspect-square bg-gray-150 flex items-center justify-center text-4xl text-gray-400">👤</div>
                )}
                <div className="p-6">
                  <h3 className="text-base font-bold text-gray-800 mb-1">{item.name}</h3>
                  <span className="block text-indigo-600 font-bold text-xs mb-3">{item.role}</span>
                  {item.bio && <p className="text-gray-500 text-xs leading-relaxed" dangerouslySetInnerHTML={{ __html: item.bio }} />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },

  banner: ({ content, settings }: any) => {
    const banners: any = {
      info: 'bg-blue-50 border-blue-500 text-blue-900',
      success: 'bg-emerald-50 border-emerald-500 text-emerald-900',
      warning: 'bg-amber-50 border-amber-500 text-amber-900',
      error: 'bg-red-50 border-red-500 text-red-900',
    };
    return (
      <div className={`p-4 border-l-4 ${banners[content.type || 'info']}`}>
        <strong>{content.heading}</strong>
        {content.description && <span> — {content.description}</span>}
        {content.link && <a href={content.link} className="font-bold ml-2 underline">{content.linkText || 'Learn More'}</a>}
      </div>
    );
  },

  custom: ({ content }: any) => {
    return <div dangerouslySetInnerHTML={{ __html: content.html || '' }} />;
  }
};

// Slugs that belong to admin/system routes and should never be resolved as CMS pages
const RESERVED_SLUGS = new Set([
  'dashboard', 'admin', 'login', 'preview', 'api', 'crm',
  'maintenance', 'forgot-password', 'reset-password',
  'sitemap.xml', 'robots.txt', '_next', 'favicon.ico',
]);

export default function DynamicCMSPage() {
  const params = useParams();
  const rawSlug = params?.slug;
  const slug = Array.isArray(rawSlug) ? '/' + rawSlug.join('/') : (rawSlug ? `/${rawSlug}` : '/');

  // Short-circuit for admin/system routes that are never CMS pages
  const baseSegment = (Array.isArray(rawSlug) ? rawSlug[0] : rawSlug) || '';
  if (RESERVED_SLUGS.has(baseSegment.toLowerCase())) {
    notFound();
  }

  const sdk = useGlobalBackend();
  const { page, loading, error } = usePageContent(sdk, slug);
  const { settings } = useGlobalSettings(sdk);

  if (loading) {
    return <div className="p-12 text-center text-lg text-gray-500">Loading dynamic page...</div>;
  }

  if (error || !page) {
    notFound();
  }

  return (
    <>
      {/* Auto-inject analytics trackers (GA, Microsoft Clarity, FB Pixel, etc.) */}
      {settings && <AnalyticsScripts settings={settings} />}
      {/* Render dynamic Schema LD+JSON scripts */}
      {page?.seo && <SchemaScript schema={page.seo.llmTxt} />}
      {/* Dynamic sections engine */}
      <main>
        <DynamicRenderer 
          sections={page?.sections_rel} 
          components={customComponents} 
        />
      </main>
    </>
  );
}
