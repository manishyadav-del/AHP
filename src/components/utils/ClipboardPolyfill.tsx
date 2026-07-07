'use client';

import { useEffect } from 'react';

export default function ClipboardPolyfill() {
  useEffect(() => {
    if (typeof window !== 'undefined' && (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function')) {
      const clipboardPolyfill = {
        writeText: async (text: string) => {
          const textarea = document.createElement('textarea');
          textarea.value = text;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.focus();
          textarea.select();
          try {
            document.execCommand('copy');
          } catch (err) {
            console.error('Fallback clipboard copy failed:', err);
          }
          document.body.removeChild(textarea);
        }
      };

      try {
        Object.defineProperty(navigator, 'clipboard', {
          value: clipboardPolyfill,
          writable: true,
          configurable: true
        });
      } catch (e) {
        // Fallback if property is not configurable on navigator
        (navigator as any).clipboard = clipboardPolyfill;
      }
    }
  }, []);

  return null;
}
