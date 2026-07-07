'use client';

import React, { Suspense, useState } from 'react';
import './globals.css';
import HomePage from './category/page';
import BlogsPage from './blogs/page';
import Hero from '@/components/Hero';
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

/* ── Custom components mapping matching [slug]/page.tsx ── */
const customComponents = {
  hero: ({ content, settings }: any) => {
    return (
      <div 
        className="relative py-32 px-6 text-center text-white min-h-[500px] flex items-center justify-center bg-cover bg-center overflow-hidden"
        style={{
          backgroundImage: content.backgroundImage ? `url(${content.backgroundImage})` : 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)',
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        {/* Subtle glassmorphic overlay */}
        <div className="absolute inset-0 z-1 bg-slate-900/60 backdrop-blur-[2px]" style={{ opacity: content.overlayOpacity ?? 0.6 }} />
        
        {/* Animated ambient blob */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl animate-pulse z-1" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl animate-pulse z-1" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          {content.heading && (
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-teal-100 to-emerald-200">
              {content.heading}
            </h1>
          )}
          {content.subheading && (
            <p className="text-lg md:text-2xl text-teal-100 font-medium max-w-2xl mx-auto">
              {content.subheading}
            </p>
          )}
          {content.description && (
            <p className="text-sm md:text-base text-slate-200 opacity-90 max-w-3xl mx-auto leading-relaxed">
              {content.description}
            </p>
          )}
          <div className="flex gap-4 justify-center pt-4">
            {content.buttonText && (
              <a 
                href={content.buttonUrl || '#'} 
                className="inline-block px-8 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white rounded-full font-extrabold text-sm shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transform hover:-translate-y-0.5 transition-all duration-200"
              >
                {content.buttonText}
              </a>
            )}
            {content.buttonText2 && (
              <a 
                href={content.buttonUrl2 || '#'} 
                className="inline-block px-8 py-3.5 border-2 border-white/80 hover:border-white text-white bg-white/5 hover:bg-white/10 rounded-full font-extrabold text-sm backdrop-blur-xs transform hover:-translate-y-0.5 transition-all duration-200"
              >
                {content.buttonText2}
              </a>
            )}
          </div>
        </div>
      </div>
    );
  },

  about: ({ content, settings }: any) => {
    return (
      <div 
        className="py-24 px-6 bg-white overflow-hidden"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className={`max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center ${content.imagePosition === 'left' ? 'md:flex-row-reverse' : ''}`}>
          <div className="space-y-6">
            {content.heading && (
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight relative after:content-[''] after:block after:w-12 after:h-1 after:bg-teal-500 after:mt-3">
                {content.heading}
              </h2>
            )}
            <div className="text-slate-600 leading-relaxed text-base prose prose-slate">
              {html(content.content)}
            </div>
          </div>
          <div className="relative">
            {/* Background design elements */}
            <div className="absolute -top-4 -left-4 w-72 h-72 bg-teal-50 rounded-3xl -z-10 transform -rotate-6" />
            <div className="absolute -bottom-4 -right-4 w-72 h-72 bg-emerald-50 rounded-3xl -z-10 transform rotate-3" />
            
            {content.image ? (
              <img 
                src={content.image} 
                alt={content.imageAlt || 'About'} 
                className="w-full rounded-2xl shadow-xl border border-slate-100 object-cover aspect-video md:aspect-square" 
              />
            ) : (
              <div className="h-[300px] border-2 border-dashed border-slate-200 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                🖼️ Image Placeholder
              </div>
            )}
          </div>
        </div>
      </div>
    );
  },

  services: ({ content, settings }: any) => {
    return (
      <div 
        className="py-24 px-6 bg-slate-50"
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

  features: ({ content, settings }: any) => {
    return (
      <div 
        className="py-24 px-6 bg-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
              {content.heading}
            </h2>
            {content.subheading && (
              <p className="text-slate-500 text-base md:text-lg">
                {html(content.subheading)}
              </p>
            )}
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {(content.items || []).map((item: any, i: number) => (
              <div 
                key={i} 
                className="flex gap-4 p-6 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all duration-300"
              >
                <div className="text-2xl bg-teal-50 text-teal-600 w-12 h-12 flex items-center justify-center rounded-xl shrink-0">
                  {item.icon || '✓'}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-slate-500 text-xs md:text-sm leading-relaxed">
                    {html(item.description)}
                  </p>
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
        className="relative py-24 px-6 text-center text-white bg-slate-900 overflow-hidden"
        style={{
          backgroundImage: content.backgroundImage ? `url(${content.backgroundImage})` : undefined,
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        {/* Soft background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-teal-950 via-slate-900 to-indigo-950 opacity-95 -z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl -z-10" />

        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
            {content.heading}
          </h2>
          <p className="text-base md:text-xl text-slate-300 opacity-90 max-w-2xl mx-auto leading-relaxed">
            {html(content.description)}
          </p>
          <div className="flex gap-4 justify-center pt-4">
            {content.buttonText && (
              <a 
                href={content.buttonUrl || '#'} 
                className="inline-block px-8 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white rounded-full font-extrabold text-sm shadow-lg shadow-teal-500/20 transform hover:-translate-y-0.5 transition-all duration-200"
              >
                {content.buttonText}
              </a>
            )}
            {content.buttonText2 && (
              <a 
                href={content.buttonUrl2 || '#'} 
                className="inline-block px-8 py-3.5 border-2 border-slate-700 hover:border-slate-500 text-slate-300 bg-white/5 hover:bg-white/10 rounded-full font-extrabold text-sm backdrop-blur-xs transform hover:-translate-y-0.5 transition-all duration-200"
              >
                {content.buttonText2}
              </a>
            )}
          </div>
        </div>
      </div>
    );
  },

  testimonials: ({ content, settings }: any) => {
    return (
      <div 
        className="py-24 px-6 bg-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
              {content.heading}
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {(content.items || []).map((item: any, i: number) => (
              <div 
                key={i} 
                className="relative bg-slate-50 p-8 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between"
              >
                {/* Quote Icon */}
                <div className="absolute top-6 right-8 text-slate-200 font-serif text-6xl select-none leading-none">
                  ”
                </div>
                
                <div>
                  <div className="text-amber-400 text-sm mb-4">
                    {'★'.repeat(item.rating || 5)}{'☆'.repeat(5 - (item.rating || 5))}
                  </div>
                  <p className="text-slate-600 italic leading-relaxed text-sm md:text-base mb-6 relative z-10">
                    "{html(item.content)}"
                  </p>
                </div>
                
                <div className="flex items-center gap-3 border-t border-slate-150 pt-4 mt-auto">
                  {item.image ? (
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-12 h-12 rounded-full object-cover border border-slate-200" 
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold uppercase">
                      {item.name?.[0]}
                    </div>
                  )}
                  <div>
                    <strong className="block text-slate-800 text-sm">{item.name}</strong>
                    <span className="block text-slate-500 text-xs">{item.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },

  blogs: ({ content, settings }: any) => {
    return (
      <div 
        className="py-24 px-6 bg-slate-50"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
              {content.heading || 'Latest Articles'}
            </h2>
            {content.subheading && (
              <p className="text-slate-500 text-base md:text-lg">
                {content.subheading}
              </p>
            )}
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {(content.items || []).map((post: any, i: number) => {
              const featImage = post.featuredImage?.secureUrl || post.featuredImage?.url || 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80';
              return (
                <article 
                  key={i} 
                  className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm flex flex-col h-full hover:shadow-lg transition-all duration-300"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img 
                      src={featImage} 
                      alt={post.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      {post.categories?.map((cat: any, cIdx: number) => (
                        <span 
                          key={cIdx} 
                          className="px-2 py-0.5 bg-teal-50 text-teal-700 text-[10px] font-bold rounded uppercase tracking-wider"
                        >
                          {cat.name}
                        </span>
                      ))}
                      <time className="text-[11px] text-slate-400 ml-auto">
                        {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                      </time>
                    </div>
                    <h3 className="text-base font-bold text-slate-800 mb-2 line-clamp-2 group-hover:text-teal-600 transition-colors">
                      <a href={`/blogs/${post.slug}`}>
                        {post.title}
                      </a>
                    </h3>
                    <p className="text-slate-500 text-xs md:text-sm mb-4 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <div className="mt-auto pt-4 border-t border-slate-50 flex items-center">
                      <a 
                        href={`/blogs/${post.slug}`} 
                        className="text-teal-600 hover:text-teal-750 font-extrabold text-xs tracking-wider uppercase flex items-center gap-1"
                      >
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

  faq: ({ content, settings }: any) => {
    return (
      <div 
        className="py-24 px-6 bg-slate-50"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16 space-y-3">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
              {content.heading}
            </h2>
            {content.subheading && (
              <p className="text-slate-500 text-base md:text-lg">
                {content.subheading}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-3">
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
        className="py-24 px-6 bg-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
              {content.heading}
            </h2>
          </div>
          <div className={`grid gap-6 ${colsMap[content.columns || 3] || 'grid-cols-3'}`}>
            {(content.items || []).map((item: any, i: number) => (
              <div 
                key={i} 
                className="relative rounded-2xl overflow-hidden aspect-[4/3] group shadow-sm hover:shadow-lg transition-all duration-300 border border-slate-100"
              >
                {item.image ? (
                  <img 
                    src={item.image} 
                    alt={item.alt || ''} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                ) : (
                  <div className="w-full h-full bg-slate-50 flex items-center justify-center text-slate-300">
                    📷
                  </div>
                )}
                {item.caption && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/90 to-transparent p-4 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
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
        className="py-16 px-6 bg-slate-900 text-white overflow-hidden relative"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        {/* Soft background accents */}
        <div className="absolute inset-0 bg-gradient-to-br from-teal-950 via-slate-900 to-indigo-950 opacity-95 -z-10" />
        
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center relative z-10">
          {(content.items || []).map((item: any, i: number) => (
            <div key={i} className="space-y-2">
              {item.icon && <div className="text-3xl text-teal-400 mb-2">{item.icon}</div>}
              <div className="text-3xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-100 to-emerald-200">
                {item.number}
              </div>
              <div className="text-xs md:text-sm text-slate-300 font-semibold tracking-wider uppercase">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  },

  team: ({ content, settings }: any) => {
    return (
      <div 
        className="py-24 px-6 bg-white"
        style={{
          paddingTop: settings.paddingTop != null ? `${settings.paddingTop}px` : undefined,
          paddingBottom: settings.paddingBottom != null ? `${settings.paddingBottom}px` : undefined,
          backgroundColor: settings.backgroundColor || undefined,
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
              {content.heading}
            </h2>
            {content.subheading && (
              <p className="text-slate-500 text-base md:text-lg">
                {content.subheading}
              </p>
            )}
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {(content.items || []).map((item: any, i: number) => (
              <div 
                key={i} 
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden text-center shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group"
              >
                <div className="relative overflow-hidden aspect-square bg-slate-100">
                  {item.image ? (
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-50 flex items-center justify-center text-4xl text-slate-300">
                      👤
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-base font-bold text-slate-800 mb-1 group-hover:text-teal-600 transition-colors">
                    {item.name}
                  </h3>
                  <span className="block text-teal-600 font-extrabold text-xs uppercase tracking-wider mb-4">
                    {item.role}
                  </span>
                  {item.bio && (
                    <p 
                      className="text-slate-500 text-xs md:text-sm leading-relaxed" 
                      dangerouslySetInnerHTML={{ __html: item.bio }} 
                    />
                  )}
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
      <div className={`p-4 border-l-4 rounded-r-xl ${banners[content.type || 'info']} shadow-xs font-medium`}>
        <strong>{content.heading}</strong>
        {content.description && <span> — {content.description}</span>}
        {content.link && (
          <a 
            href={content.link} 
            className="font-extrabold ml-2 underline text-teal-600 hover:text-teal-700"
          >
            {content.linkText || 'Learn More'}
          </a>
        )}
      </div>
    );
  },

  custom: ({ content }: any) => {
    return <div dangerouslySetInnerHTML={{ __html: content.html || '' }} />;
  }
};

export default function MyApp() {
  const sdk = useGlobalBackend();
  const { page, loading } = usePageContent(sdk, '/');
  const { settings } = useGlobalSettings(sdk);

  const hasCmsSections = page?.sections_rel && Array.isArray(page.sections_rel) && page.sections_rel.length > 0;

  if (loading) {
    return <div className="p-12 text-center text-lg text-gray-500">Loading home...</div>;
  }

  return (
    <>
      {/* Auto-inject analytics trackers (GA, Microsoft Clarity, FB Pixel, etc.) */}
      {settings && <AnalyticsScripts settings={settings} />}
      {/* Render dynamic Schema LD+JSON scripts */}
      {page?.seo && <SchemaScript schema={page.seo.llmTxt} />}

      <main className="mb-0 mt-0">
        {hasCmsSections ? (
          <DynamicRenderer 
            sections={page?.sections_rel} 
            components={customComponents} 
          />
        ) : (
          <Suspense fallback={<div className="p-12 text-center text-lg text-gray-500">Loading components...</div>}>
            <Hero />
            <HomePage />
            <BlogsPage pagePath="/" />
          </Suspense>
        )}
      </main>
    </>
  );
}