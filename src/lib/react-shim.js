/**
 * react-shim.js
 *
 * Turbopack-compatible shim for React that polyfills `useEffectEvent`.
 *
 * WHY THIS EXISTS
 * ─────────────────────────────────────────────────────────────────────
 * Mantine 9 uses `useEffectEvent` (an experimental React 19 API) in its
 * CJS and ESM bundles. React 19.2 exposes it in its CJS build
 * (`react.development.js`), but Turbopack's module-proxy for React does
 * NOT expose it as a named export in the browser bundle.
 *
 * CIRCULAR IMPORT PREVENTION
 * ─────────────────────────────────────────────────────────────────────
 * This file is aliased as `react` in Turbopack's resolveAlias.
 * Importing from `'react'` here would be circular. Instead, we import from
 * `'react-original'` which is separately aliased to the real React package
 * path — bypassing the `react` alias entirely.
 *
 * USAGE (next.config.ts turbopack.resolveAlias)
 * ─────────────────────────────────────────────────────────────────────
 *   'react-original': './node_modules/react/index.js',
 *   'react':          './src/lib/react-shim.js',
 */

// Import the real React via the 'react-original' bypass alias.
// This avoids the circular dependency that 'import from "react"' would cause.
import * as ReactOriginal from 'react-original';

// ── Re-export everything from the real React ─────────────────────────
export * from 'react-original';
export default ReactOriginal.default ?? ReactOriginal;

// ── Hooks needed for the useEffectEvent polyfill ─────────────────────
const { useRef, useLayoutEffect, useCallback } = ReactOriginal;

// ── useEffectEvent polyfill ───────────────────────────────────────────
//
// Prefer React's own implementation (available in React 19.2 CJS dev build).
// Fall back to a useRef/useCallback pattern that is semantically equivalent
// for the stable event-handler-in-effect use cases Mantine relies on:
//   – The callback is always the latest version (no stale closure).
//   – The returned function identity is stable (won't re-trigger effects).
//
export const useEffectEvent =
  // React 19.2 CJS exposes it; grab it if Turbopack's interop preserved it.
  ReactOriginal['useEffectEvent'] ??
  ReactOriginal['experimental_useEffectEvent'] ??
  // Polyfill via stable ref pattern (equivalent semantics for Mantine's usage)
  function useEffectEvent(fn) {
    const ref = useRef(fn);
    // Keep ref current on every render so the handler is never stale
    useLayoutEffect(() => {
      ref.current = fn;
    });
    // Return a stable function that always calls the latest handler
    return useCallback(function (...args) {
      return ref.current.apply(this, args);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
  };
