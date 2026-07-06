'use client';

import React, { useEffect, useState } from 'react';
import Breadcrumbs from '@/components/Breadcrumbs'; 
import { globalBackendClient } from '@/lib/global-backend';

interface LegalPageContent {
  title?: string;
  content?: string;
}

const CookiePolicyPage: React.FC = () => {
  const [cmsPage, setCmsPage] = useState<LegalPageContent | null>(null);

  useEffect(() => {
    async function fetchCookies() {
      try {
        console.log('[CookiePolicyPage] Fetching cookie policy from CMS...');
        const data = await globalBackendClient.getLegalPage('cookies');
        console.log('[CookiePolicyPage] Received data from CMS:', data);
        if (data && data.content) {
          setCmsPage(data);
        } else {
          console.warn('[CookiePolicyPage] CMS page data is empty or missing content field:', data);
        }
      } catch (err) {
        console.error('[CookiePolicyPage] Failed to fetch cookie policy from CMS:', err);
      }
    }
    fetchCookies();
  }, []);

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Cookie Policy', href: '/cookie-policy' },
  ];

  return (
    <div className="bg-gray-50 py-23 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="container mx-auto max-w-[1400px] bg-white rounded-lg shadow-md p-8 md:p-12">
        {/* Breadcrumb Trail */}
        <Breadcrumbs breadcrumbs={breadcrumbs} />

        {/* Title Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 leading-tight">
            {cmsPage?.title || 'Cookie Policy'}
          </h1>
        </div>
        
        {cmsPage?.content ? (
          <div 
            className="prose max-w-none text-gray-600 leading-relaxed font-sans" 
            dangerouslySetInnerHTML={{ __html: cmsPage.content }} 
          />
        ) : (
          <>
            {/* Fallback Static Content */}
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-800 mb-2">Introduction</h2>
              <p className="text-gray-600 leading-relaxed">
                This Cookie Policy explains how ahealthplace uses cookies and similar technologies to recognize you when you visit our website. It explains what these technologies are and why we use them, as well as your rights to control our use of them.
              </p>
            </div>

            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-800 mb-2">What are cookies?</h2>
              <p className="text-gray-600 leading-relaxed">
                Cookies are small data files that are placed on your computer or mobile device when you visit a website. Cookies are widely used by website owners in order to make their websites work, or to work more efficiently, as well as to provide reporting information.
              </p>
            </div>

            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-800 mb-2">How can I control cookies?</h2>
              <p className="text-gray-600 leading-relaxed">
                You have the right to decide whether to accept or reject cookies. You can set or amend your web browser controls to accept or refuse cookies. If you choose to reject cookies, you may still use our website though your access to some functionality and areas of our website may be restricted.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CookiePolicyPage;
