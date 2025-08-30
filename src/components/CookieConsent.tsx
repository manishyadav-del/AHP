'use client';

import React, { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import Link from 'next/link';


const CookieConsent = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = Cookies.get('cookieConsent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const acceptCookies = () => {
    Cookies.set('cookieConsent', 'accept', { expires: 365 });
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 w-full bg-[#4ccbc4] text-white text-sm p-4 flex flex-col md:flex-row items-center justify-center gap-4 z-50">
      <p className="text-center md:text-left">
        We use cookies to ensure that we give you the best experience on our website.
        If you continue to use this site we will assume that you are happy with it.
      </p>
      <div className="flex gap-2">
        <button
          onClick={acceptCookies}
          className="bg-lime-400 hover:bg-blue-600 text-white px-3 py-1 rounded transition"
        >
          Ok
        </button>
        <Link
          href="/publication"
          className="bg-lime-400 hover:bg-blue-600 text-white px-3 py-1 rounded transition"
        >
          Privacy policy
        </Link>
      </div>
    </div>
  );
};

export default CookieConsent;
