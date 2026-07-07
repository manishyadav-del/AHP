'use client';

import React, { useState, useEffect } from 'react';
import { useGlobalSettings, useGlobalBackend } from '@/lib/global-backend-next';

export default function WhatsAppWidget() {
  const sdk = useGlobalBackend();
  const { settings } = useGlobalSettings(sdk);
  const whatsapp = settings?.contactDetails?.whatsapp;
  const [showTooltip, setShowTooltip] = useState(false);

  // If WhatsApp widget is not enabled or no number is provided, render nothing
  if (!whatsapp?.showWidget || !whatsapp?.number) {
    return null;
  }

  const cleanNumber = whatsapp.number.replace(/[^\d]/g, '');
  const defaultMessage = whatsapp.defaultMessage || 'Hello! I would like to know more about your services.';
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <div 
      className="fixed bottom-6 right-6 z-[999] flex flex-col items-end"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Tooltip text */}
      <div 
        className={`bg-slate-900 text-white text-xs font-semibold py-2 px-3.5 rounded-xl shadow-lg border border-slate-800 mb-2 transition-all duration-300 transform origin-bottom whitespace-nowrap ${
          showTooltip ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-1 scale-95 pointer-events-none'
        }`}
      >
        Chat with us
        <div className="absolute top-full right-4 w-2.5 h-2.5 bg-slate-900 border-r border-b border-slate-800 transform rotate-45 -translate-y-1.5" />
      </div>

      {/* Floating Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="w-14 h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all duration-300 hover:scale-110 active:scale-95 group relative border border-emerald-400/20"
      >
        {/* Pulsing ring animation */}
        <span className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping group-hover:animate-none opacity-75" />

        {/* WhatsApp Icon */}
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          width="28" 
          height="28" 
          viewBox="0 0 24 24" 
          fill="currentColor"
          className="relative z-10 filter drop-shadow-sm transition-transform duration-300 group-hover:rotate-6"
        >
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 2.023 14.053.977 11.432.977c-5.448 0-9.87 4.373-9.874 9.802-.001 1.77.47 3.5 1.365 5.011l-.997 3.642 3.731-.978zM17.15 14.4c-.29-.145-1.713-.846-1.979-.942-.266-.097-.46-.145-.653.145-.193.29-.75.942-.919 1.135-.168.193-.338.217-.628.072-1.716-.856-2.907-1.485-4.053-2.451-.3-.254-.537-.58-.75-.953-.17-.29-.018-.448.127-.592.13-.13.29-.338.435-.507.145-.168.193-.29.29-.483.097-.193.048-.361-.024-.507-.072-.145-.653-1.573-.895-2.152-.235-.566-.475-.489-.653-.497-.168-.008-.362-.01-.556-.01-.193 0-.507.072-.773.361-.266.29-1.014.99-1.014 2.413 0 1.423 1.037 2.798 1.182 2.992.145.193 2.041 3.117 4.945 4.37.69.298 1.23.476 1.65.61.693.22 1.325.19 1.825.115.557-.083 1.713-.7 1.954-1.377.243-.676.243-1.256.17-1.377-.073-.122-.266-.194-.556-.34z"/>
        </svg>
      </a>
    </div>
  );
}
