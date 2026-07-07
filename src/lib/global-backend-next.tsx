/**
 * Global Backend Hooks — Shim
 *
 * The @global/global-backend-next SDK package is no longer needed.
 * The backend now runs embedded in the same Next.js app.
 *
 * These hooks fetch data from the local backend API routes directly
 * so that all existing components continue to work without modification.
 */

'use client';

import { useState, useEffect, useRef, useContext, createContext } from 'react';

// ── Context (replaces GlobalBackendProvider) ──────────────────────────────

const GlobalBackendContext = createContext<any>(null);

export function GlobalBackendProvider({ children, client }: { children: React.ReactNode; client?: any }) {
  return (
    <GlobalBackendContext.Provider value={client || {}}>
      {children}
    </GlobalBackendContext.Provider>
  );
}

export function useGlobalBackend() {
  return useContext(GlobalBackendContext) || {};
}

// ── useGlobalSettings ──────────────────────────────────────────────────────

function normalizeUrl(url: any): any {
  if (typeof url !== 'string') return url;
  let path = url.trim();
  if (path.startsWith('/legal/')) {
    const slug = path.replace('/legal/', '');
    if (slug === 'privacy') return '/privacy-policy';
    if (slug === 'terms') return '/terms-and-conditions';
    if (slug === 'cookie' || slug === 'cookies') return '/cookie-policy';
    if (slug === 'refund' || slug === 'refunds') return '/refund-policy';
    if (slug === 'disclaimer') return '/disclaimer';
  }
  return path;
}

function normalizeNavItems(items: any[]): any[] {
  if (!Array.isArray(items)) return [];
  return items.map((item: any) => ({
    ...item,
    path: normalizeUrl(item.path || item.href || item.url),
    href: normalizeUrl(item.path || item.href || item.url),
    url: normalizeUrl(item.path || item.href || item.url),
    items: Array.isArray(item.items) ? normalizeNavItems(item.items) : undefined
  }));
}

function normalizeFooterSettings(footer: any) {
  if (!footer) return footer;
  const cloned = { ...footer };
  if (Array.isArray(cloned.columns)) {
    cloned.columns = cloned.columns.map((col: any) => {
      const clonedCol = { ...col };
      if (Array.isArray(clonedCol.links)) {
        clonedCol.links = clonedCol.links.map((lnk: any) => ({
          ...lnk,
          href: normalizeUrl(lnk.href || lnk.url || lnk.path),
          url: normalizeUrl(lnk.href || lnk.url || lnk.path)
        }));
      }
      return clonedCol;
    });
  }
  return cloned;
}

export function useGlobalSettings(_sdk?: any) {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    fetch('/api/global-settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        const rawSettings = data?.data || data?.settings || data || null;
        if (rawSettings) {
          rawSettings.footer = normalizeFooterSettings(rawSettings.footer);
          if (rawSettings.navigation) {
            Object.keys(rawSettings.navigation).forEach(key => {
              if (Array.isArray(rawSettings.navigation[key])) {
                rawSettings.navigation[key] = normalizeNavItems(rawSettings.navigation[key]);
              }
            });
          }
        }
        setSettings(rawSettings);
        setLoading(false);
      })
      .catch((err) => {
        console.error('[useGlobalSettings] error:', err);
        setError(err);
        setLoading(false);
      });
  }, []);

  return { settings, loading, error };
}

// ── useNavigation ──────────────────────────────────────────────────────────

export function useNavigation(_sdk?: any, location: string = 'header') {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    fetch(`/api/navigation/public?location=${encodeURIComponent(location)}&siteId=${siteId}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        const rawItems = data?.data?.items || data?.items || data?.navigation || [];
        setItems(normalizeNavItems(rawItems));
        setLoading(false);
      })
      .catch((err) => {
        console.error('[useNavigation] error:', err);
        setLoading(false);
      });
  }, [location]);

  return { items, loading };
}

// ── usePageContent ────────────────────────────────────────────────────────

export function usePageContent(_sdk?: any, slug?: string) {
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const fetched = useRef(false);

  useEffect(() => {
    if (!slug || fetched.current) return;
    fetched.current = true;
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    fetch(`/api/content/by-slug/${encodeURIComponent(slug)}?siteId=${siteId}`)
      .then((r) => r.json())
      .then((data) => {
        const pageData = data?.page || data?.data || null;
        if (pageData) {
          pageData.sections_rel = data.sections || pageData.sections || [];
          pageData.sections = data.sections || pageData.sections || [];
        }
        setPage(pageData);
        setLoading(false);
      })
      .catch((err) => {
        console.error('[usePageContent] error:', err);
        setLoading(false);
      });
  }, [slug]);

  return { page, loading };
}

// ── useComponentData ──────────────────────────────────────────────────────

export function useComponentData(_sdk?: any, componentName?: string, routePath?: string) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const fetched = useRef(false);

  useEffect(() => {
    if (!componentName || fetched.current) return;
    fetched.current = true;
    const params = new URLSearchParams({ name: componentName });
    if (routePath) params.set('route', routePath);
    fetch(`/api/components/data?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => {
        setData(res?.data || null);
        setLoading(false);
      })
      .catch((err) => {
        console.error('[useComponentData] error:', err);
        setLoading(false);
      });
  }, [componentName, routePath]);

  return { data, loading };
}

// ── DynamicRenderer ───────────────────────────────────────────────────────

export function DynamicRenderer({ sections, components }: { sections?: any[]; components?: Record<string, React.ComponentType<any>> }) {
  if (!sections || sections.length === 0) return null;
  return (
    <>
      {sections.map((s: any, i: number) => {
        const Comp = components?.[s.type] || components?.[String(s.type).toLowerCase()] || components?.[String(s.type).toUpperCase()];
        if (!Comp) {
          console.warn(`[DynamicRenderer] Unrecognized section type: ${s.type}`);
          return null;
        }
        return <Comp key={s.id || i} content={s.content || {}} settings={s.settings || {}} />;
      })}
    </>
  );
}

// ── SchemaScript ──────────────────────────────────────────────────────────

export function SchemaScript({ schema }: { schema?: any }) {
  if (!schema) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ── AnalyticsScripts ──────────────────────────────────────────────────────

export function AnalyticsScripts({ settings }: { settings?: any }) {
  useEffect(() => {
    if (!settings) return;

    const analytics = settings.analytics || {};
    const scripts = settings.scripts || {};

    // Helper to dynamically execute scripts inside an HTML string
    const injectHtmlSnippet = (htmlString: string, container: HTMLElement) => {
      if (!htmlString) return;
      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlString, "text/html");
        
        // Inject non-script tags
        Array.from(doc.body.childNodes).forEach((node: any) => {
          if (node.tagName !== "SCRIPT") {
            container.appendChild(node.cloneNode(true));
          }
        });

        // Inject script tags manually to ensure browser executes them
        Array.from(doc.querySelectorAll("script")).forEach((script: any) => {
          const newScript = document.createElement("script");
          Array.from(script.attributes).forEach((attr: any) => {
            newScript.setAttribute(attr.name, attr.value);
          });
          newScript.innerHTML = script.innerHTML;
          container.appendChild(newScript);
        });
      } catch (err) {
        console.error("Failed to parse custom scripts HTML snippet:", err);
      }
    };

    // ── 1. Google Tag Manager ──────────────────────────────────────────────
    const gtmId = analytics.gtmId || analytics.googleTagManagerId;
    if (gtmId && !document.getElementById("gtm-script")) {
      const gtmScript = document.createElement("script");
      gtmScript.id = "gtm-script";
      gtmScript.innerHTML = `
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${gtmId}');
      `;
      document.head.appendChild(gtmScript);
    }

    // ── 2. Google Analytics (Gtag) ─────────────────────────────────────────
    const gaId = analytics.gaMeasurementId || analytics.googleAnalyticsId;
    if (gaId && !document.getElementById("ga-script")) {
      const gaScript = document.createElement("script");
      gaScript.id = "ga-script";
      gaScript.async = true;
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      document.head.appendChild(gaScript);

      const gaInit = document.createElement("script");
      gaInit.id = "ga-init";
      gaInit.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${gaId}');
      `;
      document.head.appendChild(gaInit);
    }

    // ── 3. Microsoft Clarity ───────────────────────────────────────────────
    const clarityId = analytics.clarityId;
    if (clarityId && !document.getElementById("clarity-script")) {
      const clarityScript = document.createElement("script");
      clarityScript.id = "clarity-script";
      clarityScript.innerHTML = `
        (function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window,document,"clarity","script","${clarityId}");
      `;
      document.head.appendChild(clarityScript);
    }

    // ── 4. Google Search Console ───────────────────────────────────────────
    const gscCode = analytics.searchConsoleVerification || analytics.searchConsoleId;
    if (gscCode && !document.querySelector('meta[name="google-site-verification"]')) {
      const meta = document.createElement("meta");
      meta.name = "google-site-verification";
      meta.content = gscCode;
      document.head.appendChild(meta);
    }

    // ── 5. Facebook Meta Pixel ─────────────────────────────────────────────
    const pixelId = analytics.metaPixelId;
    if (pixelId && !document.getElementById("meta-pixel")) {
      const metaScript = document.createElement("script");
      metaScript.id = "meta-pixel";
      metaScript.innerHTML = `
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window,document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${pixelId}');
        fbq('track', 'PageView');
      `;
      document.head.appendChild(metaScript);

      const metaNoscript = document.createElement("noscript");
      metaNoscript.id = "meta-pixel-noscript";
      const metaImg = document.createElement("img");
      metaImg.height = 1;
      metaImg.width = 1;
      metaImg.style.display = "none";
      metaImg.src = `https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`;
      metaNoscript.appendChild(metaImg);
      document.body.appendChild(metaNoscript);
    }

    // ── 6. LinkedIn Partner Insights ────────────────────────────────────────
    const linkedinId = analytics.linkedInTagId || analytics.linkedinPartnerId;
    if (linkedinId && !document.getElementById("linkedin-insight")) {
      const linkedinScript = document.createElement("script");
      linkedinScript.id = "linkedin-insight";
      linkedinScript.innerHTML = `
        _linkedin_partner_id = "${linkedinId}";
        window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
        window._linkedin_data_partner_ids.push(_linkedin_partner_id);
        (function(l) {
        if (!l) {window._linkedin_data_partner_script_loaded = true;
        var d = document; var s = d.getElementsByTagName("script")[0];
        var b = d.createElement("script");
        b.type = "text/javascript";b.async = true;
        b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
        s.parentNode.insertBefore(b, s);}})(window._linkedin_data_partner_ids[0]);
      `;
      document.head.appendChild(linkedinScript);

      const liNoscript = document.createElement("noscript");
      liNoscript.id = "linkedin-insight-noscript";
      const liImg = document.createElement("img");
      liImg.height = 1;
      liImg.width = 1;
      liImg.style.display = "none";
      liImg.src = `https://px.ads.linkedin.com/collect/?pid=${linkedinId}&fmt=gif`;
      liNoscript.appendChild(liImg);
      document.body.appendChild(liNoscript);
    }

    // ── 7. Google AdSense ──────────────────────────────────────────────────
    const adsenseId = analytics.googleAdSenseId;
    if (adsenseId && !document.getElementById("adsense-script")) {
      const adsenseScript = document.createElement("script");
      adsenseScript.id = "adsense-script";
      adsenseScript.async = true;
      adsenseScript.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`;
      adsenseScript.crossOrigin = "anonymous";
      document.head.appendChild(adsenseScript);
    }

    // ── 8. Custom Scripts ──────────────────────────────────────────────────
    if (scripts.head) {
      const customHeadContainer = document.createElement("div");
      customHeadContainer.id = "custom-head-scripts";
      customHeadContainer.style.display = "none";
      injectHtmlSnippet(scripts.head, customHeadContainer);
      document.head.appendChild(customHeadContainer);
    }

    if (scripts.body) {
      const customBodyContainer = document.createElement("div");
      customBodyContainer.id = "custom-body-scripts";
      customBodyContainer.style.display = "none";
      injectHtmlSnippet(scripts.body, customBodyContainer);
      document.body.appendChild(customBodyContainer);
    }

    // Cleanup scripts on unmount to avoid duplication during SPA navigation
    return () => {
      [
        "gtm-script",
        "ga-script",
        "ga-init",
        "clarity-script",
        "meta-pixel",
        "meta-pixel-noscript",
        "linkedin-insight",
        "linkedin-insight-noscript",
        "adsense-script",
        "custom-head-scripts",
        "custom-body-scripts",
      ].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
      const meta = document.querySelector('meta[name="google-site-verification"]');
      if (meta) meta.remove();
    };
  }, [settings]);

  return null;
}

// ── Default export (the SDK class shim) ───────────────────────────────────

export class GlobalBackendSDK {
  constructor(_opts?: any) {}
  async initialize() {}
}

export class GlobalBackendClient {
  private apiUrl: string;
  private apiKey: string;

  constructor(opts?: any) {
    // In client browser, use relative paths to avoid host/CORS mismatch issues
    this.apiUrl = typeof window !== 'undefined' ? '' : (opts?.apiUrl || '');
    this.apiKey = opts?.apiKey || '';
  }

  async fetch<T = any>(endpoint: string): Promise<T> {
    try {
      const res = await globalThis.fetch(`${this.apiUrl}/api${endpoint}`, {
        headers: { 'x-api-key': this.apiKey },
      });
      if (!res.ok) {
        return {} as T;
      }
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await res.json();
      }
      return {} as T;
    } catch (e) {
      console.warn(`[GlobalBackendClient] fetch error for ${endpoint}:`, e);
      return {} as T;
    }
  }

  async getBlogs(opts?: any) {
    const params = new URLSearchParams();
    if (opts?.pagePath) params.set('pagePath', opts.pagePath);
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    params.set('siteId', siteId);
    const res = await globalThis.fetch(`${this.apiUrl}/api/posts/public?${params.toString()}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    const data = await res.json();
    return { blogs: data?.data?.posts || data?.posts || [] };
  }

  async getServices(opts?: any) {
    const params = new URLSearchParams();
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    params.set('siteId', siteId);
    if (opts?.search) params.set('search', opts.search);
    const res = await globalThis.fetch(`${this.apiUrl}/api/services/public?${params.toString()}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    const data = await res.json();
    return { services: data?.data?.services || data?.services || [] };
  }

  async getHeader() {
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    const res = await globalThis.fetch(`${this.apiUrl}/api/header/public?siteId=${siteId}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    const data = await res.json();
    return data?.data || data?.header || null;
  }

  async getFooter() {
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    const res = await globalThis.fetch(`${this.apiUrl}/api/footer/public?siteId=${siteId}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    const data = await res.json();
    return data?.data || data?.footer || null;
  }

  async getLegalPage(type: string) {
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    const res = await globalThis.fetch(`${this.apiUrl}/api/legal/${encodeURIComponent(type)}?siteId=${siteId}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    const data = await res.json();
    return data?.data?.legalPage || data?.legalPage || null;
  }
}

export function registerPage(_opts?: any) {
  // No-op: page registration is handled by the embedded backend
}

export function initSDK() {
  // No-op: SDK is no longer an external service
}

// CMSClient — Note: for server-side use, import from @/lib/cms instead.
// This stub is kept here only so that any remaining import from this package
// doesn't cause a module-not-found error.
export class CMSClient {
  constructor(_opts?: any) {}
}

