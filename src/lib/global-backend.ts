/**
 * Global Backend — Initialization
 *
 * The backend is now embedded directly in this Next.js app.
 * The SDK is replaced by local shim implementations.
 * Page registration is a no-op since routing is handled by the embedded backend.
 */

import { GlobalBackendSDK, GlobalBackendClient, registerPage } from '@/lib/global-backend-next';

// Register frontend pages for the CMS route registry
registerPage({ name: 'Home', route: '/', layout: 'landing' });
registerPage({ name: 'About Us', route: '/about-us', layout: 'default' });
registerPage({ name: 'Contact', route: '/contact', layout: 'default' });
registerPage({ name: 'Blogs', route: '/blogs', layout: 'sidebar' });
registerPage({ name: 'Blog Post', route: '/[slug]', layout: 'default' });
registerPage({ name: 'Privacy Policy', route: '/privacy-policy', layout: 'full-width' });
registerPage({ name: 'Terms & Conditions', route: '/terms-and-conditions', layout: 'full-width' });
registerPage({ name: 'Services', route: '/services', layout: 'default' });

const backendUrl = process.env.NEXT_PUBLIC_GLOBAL_BACKEND_URL || 'http://localhost:3001';
const apiKey = process.env.GLOBAL_BACKEND_API_KEY || process.env.NEXT_PUBLIC_GLOBAL_BACKEND_API_KEY || 'gbl_api_key_ahealthplace_2026';

export const sdk = new GlobalBackendSDK({
  apiKey,
  websiteId: process.env.GLOBAL_BACKEND_WEBSITE_ID || 'ahealthplace_website_id_123',
  backendUrl,
  domain: process.env.GLOBAL_BACKEND_DOMAIN || process.env.NEXT_PUBLIC_SITE_URL || 'localhost:3001',
  debug: process.env.NODE_ENV === 'development',
});

export const globalBackendClient = new GlobalBackendClient({
  apiKey,
  apiUrl: backendUrl,
});

export function initSDK() {
  // No-op: backend is embedded, no SDK initialization required
  console.log('[Global Backend] Embedded backend initialized.');
}
