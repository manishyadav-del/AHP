'use client';

import React, { useState, useEffect } from 'react';

export default function LeadPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  useEffect(() => {
    // Intercept clicks on links that point to '#lead' or '#appointment' or '#popup'
    const handleInterceptClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      if (anchor) {
        const href = anchor.getAttribute('href');
        if (href === '#lead' || href === '#appointment' || href === '#popup') {
          e.preventDefault();
          setIsOpen(true);
        }
      }
    };

    document.addEventListener('click', handleInterceptClick);
    return () => document.removeEventListener('click', handleInterceptClick);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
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
          setIsOpen(false);
          setStatus('idle');
        }, 2500);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]">
      <div 
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Book Appointment</h3>
            <p className="text-slate-500 text-xs mt-1">Get in touch with our healthcare team today</p>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="text-slate-400 hover:text-slate-600 font-bold text-2xl transition-colors bg-transparent border-none cursor-pointer"
          >
            ×
          </button>
        </div>

        {/* Content / Form */}
        <div className="p-6">
          {status === 'success' ? (
            <div className="text-center py-8">
              <span className="text-4xl">✅</span>
              <h4 className="text-lg font-bold text-slate-800 mt-4">Thank You!</h4>
              <p className="text-slate-500 text-sm mt-2">Your request was submitted successfully. We will reach out shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name *</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name" 
                  required
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-indigo-500 transition-colors"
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
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Message</label>
                <textarea 
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your inquiry" 
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-indigo-500 transition-colors resize-none"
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
  );
}
