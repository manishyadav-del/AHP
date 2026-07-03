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

export function useGlobalSettings(_sdk?: any) {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    fetch('/api/global-settings')
      .then((r) => r.json())
      .then((data) => {
        setSettings(data?.data || data?.settings || data || null);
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
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'ahealthplace';
    fetch(`/api/navigation/public?location=${encodeURIComponent(location)}&siteId=${siteId}`)
      .then((r) => r.json())
      .then((data) => {
        setItems(data?.data?.items || data?.items || data?.navigation || []);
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
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'ahealthplace';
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
        const Comp = components?.[s.type];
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
  // Analytics scripts are rendered server-side in layout.tsx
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
    this.apiUrl = opts?.apiUrl || '';
    this.apiKey = opts?.apiKey || '';
  }

  async fetch<T = any>(endpoint: string): Promise<T> {
    const res = await globalThis.fetch(`${this.apiUrl}/api${endpoint}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    return res.json();
  }

  async getBlogs(opts?: any) {
    const params = new URLSearchParams();
    if (opts?.pagePath) params.set('pagePath', opts.pagePath);
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'ahealthplace';
    params.set('siteId', siteId);
    const res = await globalThis.fetch(`${this.apiUrl}/api/posts/public?${params.toString()}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    const data = await res.json();
    return { blogs: data?.data?.posts || data?.posts || [] };
  }

  async getServices(opts?: any) {
    const params = new URLSearchParams();
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'ahealthplace';
    params.set('siteId', siteId);
    if (opts?.search) params.set('search', opts.search);
    const res = await globalThis.fetch(`${this.apiUrl}/api/services/public?${params.toString()}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    const data = await res.json();
    return { services: data?.data?.services || data?.services || [] };
  }

  async getHeader() {
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'ahealthplace';
    const res = await globalThis.fetch(`${this.apiUrl}/api/header/public?siteId=${siteId}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    const data = await res.json();
    return data?.data || data?.header || null;
  }

  async getFooter() {
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'ahealthplace';
    const res = await globalThis.fetch(`${this.apiUrl}/api/footer/public?siteId=${siteId}`, {
      headers: { 'x-api-key': this.apiKey },
    });
    const data = await res.json();
    return data?.data || data?.footer || null;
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

