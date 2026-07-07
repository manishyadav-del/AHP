'use client';

import React, { useState, useEffect } from 'react';
import * as Icons from 'lucide-react';
import { useGlobalSettings, useGlobalBackend } from '@/lib/global-backend-next';

export default function LeadPopup() {
  const sdk = useGlobalBackend();
  const { settings } = useGlobalSettings(sdk);
  const ctaConfig = settings?.ctaConfig;

  // State for default appointment modal
  const [isDefaultOpen, setIsDefaultOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  // State for dynamic custom popups
  const [activePopup, setActivePopup] = useState<any>(null);
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [customStatus, setCustomStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  // 1. Intercept hash links like #lead, #appointment, #popup for default modal
  useEffect(() => {
    const handleInterceptClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      if (anchor) {
        const href = anchor.getAttribute('href');
        if (href === '#lead' || href === '#appointment' || href === '#popup') {
          e.preventDefault();
          setIsDefaultOpen(true);
        }
      }
    };

    document.addEventListener('click', handleInterceptClick);
    return () => document.removeEventListener('click', handleInterceptClick);
  }, []);

  // 2. Trigger dynamic backend-defined popups
  useEffect(() => {
    if (!ctaConfig || !Array.isArray(ctaConfig.popups) || ctaConfig.popups.length === 0) {
      return;
    }

    const activePopups = ctaConfig.popups.filter((p: any) => p.enabled !== false);
    const scrollListeners: (() => void)[] = [];
    const timers: NodeJS.Timeout[] = [];

    activePopups.forEach((popup: any) => {
      if (popup.showOnce && localStorage.getItem(`popup-seen-${popup.id}`)) {
        return;
      }

      const triggerPopup = () => {
        setActivePopup(popup);
        setIsCustomOpen(true);
        if (popup.showOnce) {
          localStorage.setItem(`popup-seen-${popup.id}`, 'true');
        }
      };

      if (popup.triggerOn === 'page-load' || popup.triggerOn === 'time-delay' || popup.triggerOn === 'delay') {
        const delay = parseFloat(popup.triggerValue || '0') * 1000;
        const timer = setTimeout(triggerPopup, delay);
        timers.push(timer);
      } else if (popup.triggerOn === 'scroll-depth' || popup.triggerOn === 'scroll') {
        const threshold = parseFloat(popup.triggerValue || '30') / 100;
        const handleScroll = () => {
          const scrollTop = window.scrollY;
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (docHeight > 0 && scrollTop / docHeight >= threshold) {
            triggerPopup();
            window.removeEventListener('scroll', handleScroll);
          }
        };
        window.addEventListener('scroll', handleScroll);
        scrollListeners.push(() => window.removeEventListener('scroll', handleScroll));
      } else if (popup.triggerOn === 'exit-intent') {
        const handleMouseLeave = (e: MouseEvent) => {
          if (e.clientY < 50) {
            triggerPopup();
            document.removeEventListener('mouseleave', handleMouseLeave);
          }
        };
        document.addEventListener('mouseleave', handleMouseLeave);
        scrollListeners.push(() => document.removeEventListener('mouseleave', handleMouseLeave));
      }
    });

    return () => {
      timers.forEach((t) => clearTimeout(t));
      scrollListeners.forEach((fn) => fn());
    };
  }, [ctaConfig]);

  // Handle default submission
  const handleDefaultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    setStatus('submitting');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, subject: 'Appointment Request' }),
      });

      if (res.ok) {
        setStatus('success');
        setName('');
        setEmail('');
        setMessage('');
        setTimeout(() => {
          setIsDefaultOpen(false);
          setStatus('idle');
        }, 2000);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  // Handle custom lead capture submission
  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName || !customEmail) return;

    setCustomStatus('submitting');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: customName, 
          email: customEmail, 
          message: customMessage || `Lead capture from popup: ${activePopup?.title}`,
          subject: `Popup Lead: ${activePopup?.title || 'General'}` 
        }),
      });

      if (res.ok) {
        setCustomStatus('success');
        setCustomName('');
        setCustomEmail('');
        setCustomMessage('');
        setTimeout(() => {
          setIsCustomOpen(false);
          setCustomStatus('idle');
          setActivePopup(null);
        }, 2000);
      } else {
        setCustomStatus('error');
      }
    } catch {
      setCustomStatus('error');
    }
  };

  // Icon mapping helper for floating buttons
  const getIcon = (iconName: string) => {
    if (!iconName) return Icons.HelpCircle;
    const name = iconName.trim().charAt(0).toUpperCase() + iconName.trim().slice(1);
    const IconComponent = (Icons as any)[name] || (Icons as any)[iconName] || Icons.HelpCircle;
    return IconComponent;
  };

  // Render floating buttons
  const floatingButtons = ctaConfig?.floatingButtons || [];
  const activeButtons = floatingButtons.filter((btn: any) => btn.enabled !== false);

  return (
    <>
      {/* ── DEFAULT APPOINTMENT MODAL ── */}
      {isDefaultOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]">
          <div 
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Book Appointment</h3>
                <p className="text-slate-500 text-xs mt-1">Get in touch with our healthcare team today</p>
              </div>
              <button 
                onClick={() => setIsDefaultOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-2xl transition-colors bg-transparent border-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {status === 'success' ? (
                <div className="text-center py-8">
                  <span className="text-4xl">✅</span>
                  <h4 className="text-lg font-bold text-slate-800 mt-4">Thank You!</h4>
                  <p className="text-slate-500 text-sm mt-2">Your request was submitted successfully. We will reach out shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleDefaultSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name *</label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name" 
                      required
                      className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-indigo-500 transition-colors text-slate-800"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address *</label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email" 
                      required
                      className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-indigo-500 transition-colors text-slate-800"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Message</label>
                    <textarea 
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe your inquiry" 
                      className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-indigo-500 transition-colors resize-none text-slate-800"
                    />
                  </div>

                  {status === 'error' && (
                    <div className="text-red-500 text-xs font-semibold text-center">
                      ⚠️ Failed to submit request. Please try again.
                    </div>
                  )}

                  <button 
                    type="submit" 
                    disabled={status === 'submitting'}
                    className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-3.5 rounded-lg text-sm transition-colors cursor-pointer"
                  >
                    {status === 'submitting' ? 'Submitting...' : 'Send Inquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── BACKEND CONFIG DYNAMIC CUSTOM POPUPS ── */}
      {isCustomOpen && activePopup && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]">
          <div 
            className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-800">{activePopup.title || 'Special Offer'}</h3>
              </div>
              <button 
                onClick={() => {
                  setIsCustomOpen(false);
                  setActivePopup(null);
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-2xl transition-colors bg-transparent border-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {activePopup.body && (
                <p className="text-slate-600 text-sm leading-relaxed mb-6">{activePopup.body}</p>
              )}

              {activePopup.type === 'lead-capture' ? (
                customStatus === 'success' ? (
                  <div className="text-center py-4">
                    <span className="text-4xl">🎉</span>
                    <h4 className="text-lg font-bold text-slate-800 mt-4">Thank You!</h4>
                    <p className="text-slate-500 text-sm mt-2">You have been successfully registered.</p>
                  </div>
                ) : (
                  <form onSubmit={handleCustomSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name *</label>
                      <input 
                        type="text" 
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="Enter your name" 
                        required
                        className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-indigo-500 transition-colors text-slate-800"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address *</label>
                      <input 
                        type="email" 
                        value={customEmail}
                        onChange={(e) => setCustomEmail(e.target.value)}
                        placeholder="Enter your email" 
                        required
                        className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-indigo-500 transition-colors text-slate-800"
                      />
                    </div>

                    {customStatus === 'error' && (
                      <div className="text-red-500 text-xs font-semibold text-center">
                        ⚠️ Failed to submit request. Please try again.
                      </div>
                    )}

                    <button 
                      type="submit" 
                      disabled={customStatus === 'submitting'}
                      className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-3.5 rounded-lg text-sm transition-colors cursor-pointer"
                    >
                      {customStatus === 'submitting' ? 'Submitting...' : (activePopup.buttonText || 'Sign Up Now')}
                    </button>
                  </form>
                )
              ) : (
                /* Information or Marketing Popup */
                <div className="flex flex-col gap-4">
                  {activePopup.buttonText && activePopup.buttonLink && (
                    <a 
                      href={activePopup.buttonLink}
                      target={activePopup.buttonLink.startsWith('http') ? '_blank' : undefined}
                      rel={activePopup.buttonLink.startsWith('http') ? 'noopener noreferrer' : undefined}
                      onClick={() => {
                        setIsCustomOpen(false);
                        setActivePopup(null);
                      }}
                      className="w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-lg text-sm transition-colors cursor-pointer block"
                    >
                      {activePopup.buttonText}
                    </a>
                  )}
                  <button 
                    onClick={() => {
                      setIsCustomOpen(false);
                      setActivePopup(null);
                    }}
                    className="w-full text-center bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-lg text-sm transition-colors cursor-pointer border-none"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── BACKEND CONFIG DYNAMIC FLOATING BUTTONS ── */}
      {activeButtons.map((btn: any) => {
        const IconComponent = getIcon(btn.icon);
        const positionStyles: React.CSSProperties = {
          position: 'fixed',
          zIndex: 999,
          backgroundColor: btn.color || '#0d9488',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        };

        if (btn.position === 'bottom-left') {
          positionStyles.bottom = '24px';
          positionStyles.left = '24px';
        } else if (btn.position === 'bottom-right') {
          positionStyles.bottom = '24px';
          positionStyles.right = '24px';
        } else if (btn.position === 'top-left') {
          positionStyles.top = '96px';
          positionStyles.left = '24px';
        } else if (btn.position === 'top-right') {
          positionStyles.top = '96px';
          positionStyles.right = '24px';
        }

        return (
          <a
            key={btn.id}
            href={btn.link}
            target={btn.link.startsWith('http') ? '_blank' : undefined}
            rel={btn.link.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="flex items-center gap-2 px-4 py-3 rounded-full text-white font-bold transition-all hover:scale-105 duration-200 animate-in fade-in slide-in-from-bottom-5 duration-300"
            style={positionStyles}
          >
            {IconComponent && <IconComponent size={18} />}
            <span className="text-sm">{btn.label}</span>
          </a>
        );
      })}
    </>
  );
}
