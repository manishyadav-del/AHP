/**
 * Backend SDK Shim — @global/backend-sdk
 *
 * The backend is now embedded in the same Next.js app, so the external
 * backend-sdk connector is replaced with this local implementation.
 *
 * createConnector() returns a Next.js Route Handler that processes webhook
 * sync events from the admin panel (same-origin calls).
 */

import { NextResponse } from 'next/server';

interface ConnectorOptions {
  secret?: string;
  onPull?: (type: string, queryParams: any) => Promise<any>;
  onSync?: (body: any) => Promise<void>;
  onPageUpdate?: (action: string, page: any) => Promise<void>;
  onRouteUpdate?: (action: string, route: any) => Promise<void>;
}

export function createConnector(opts: ConnectorOptions) {
  const secret = opts.secret || process.env.GLOBAL_BACKEND_SYNC_SECRET || 'your-super-secret-key';

  async function handler(req: Request) {
    // Verify secret
    const authHeader = req.headers.get('x-sync-secret') || req.headers.get('authorization');
    const providedSecret = authHeader?.replace('Bearer ', '');
    if (providedSecret !== secret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const method = req.method.toUpperCase();

    // GET — pull data from this frontend's local DB
    if (method === 'GET') {
      const type = url.searchParams.get('type') || 'unknown';
      try {
        const data = opts.onPull ? await opts.onPull(type, Object.fromEntries(url.searchParams)) : [];
        return NextResponse.json({ success: true, data });
      } catch (err: any) {
        console.error('[Connector] onPull error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
      }
    }

    // POST — receive sync payload from the admin/CRM
    if (method === 'POST') {
      try {
        const body = await req.json();

        if (body.event === 'page.update' || body.event === 'page.create' || body.event === 'page.delete') {
          if (opts.onPageUpdate) await opts.onPageUpdate(body.event, body.data);
        } else if (body.event === 'route.update') {
          if (opts.onRouteUpdate) await opts.onRouteUpdate(body.event, body.data);
        } else {
          if (opts.onSync) await opts.onSync(body);
        }

        return NextResponse.json({ success: true });
      } catch (err: any) {
        console.error('[Connector] onSync error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
      }
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  }

  return handler;
}
