'use client';

import React, { Suspense, useState } from 'react';
import './globals.css';
import HomePage from './category/page';
import BlogsPage from './blogs/page';
import Hero from '@/components/Hero';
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

/* ── Custom components mapping matching [slug]/page.tsx ── */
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
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">{content.heading || 'Our Services'}</h2>
            {content.subheading && <p className="text-gray-500 text-lg">{content.subheading}</p>}
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {(content.items || []).map((item: any, i: number) => (
              <div key={i} className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm text-center">
                <div className="text-4xl mb-4">{item.icon || '⭐'}</div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed mb-4">{html(item.description)}</p>
                {item.link && <a href={item.link} className="text-indigo-600 font-bold text-sm hover:underline">Learn More →</a>}
              </div>
            ))}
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