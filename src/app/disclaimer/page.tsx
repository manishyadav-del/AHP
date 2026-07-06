'use client';

import React, { useEffect, useState } from 'react';
import Breadcrumbs from '@/components/Breadcrumbs'; 
import { globalBackendClient } from '@/lib/global-backend';

interface LegalPageContent {
  title?: string;
  content?: string;
}

const DisclaimerPage: React.FC = () => {
  const [cmsPage, setCmsPage] = useState<LegalPageContent | null>(null);

  useEffect(() => {
    async function fetchDisclaimer() {
      try {
        console.log('[DisclaimerPage] Fetching disclaimer from CMS...');
        const data = await globalBackendClient.getLegalPage('disclaimer');
        console.log('[DisclaimerPage] Received data from CMS:', data);
        if (data && data.content) {
          setCmsPage(data);
        } else {
          console.warn('[DisclaimerPage] CMS page data is empty or missing content field:', data);
        }
      } catch (err) {
        console.error('[DisclaimerPage] Failed to fetch disclaimer from CMS:', err);
      }
    }
    fetchDisclaimer();
  }, []);

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Disclaimer', href: '/disclaimer' },
  ];

  return (
    <div className="bg-gray-50 py-23 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="container mx-auto max-w-[1400px] bg-white rounded-lg shadow-md p-8 md:p-12">
        {/* Breadcrumb Trail */}
        <Breadcrumbs breadcrumbs={breadcrumbs} />

        {/* Title Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 leading-tight">
            {cmsPage?.title || 'Disclaimer'}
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
              <h2 className="text-xl font-bold text-gray-800 mb-2">General Disclaimer</h2>
              <p className="text-gray-600 leading-relaxed">
                The information provided by ahealthplace is for general informational purposes only. All information on the site is provided in good faith, however we make no representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity, reliability, availability or completeness of any information on the site.
              </p>
            </div>

            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-800 mb-2">Professional Disclaimer</h2>
              <p className="text-gray-600 leading-relaxed">
                The site cannot and does not contain medical/health advice. The medical/health information is provided for general informational and educational purposes only and is not a substitute for professional advice. Accordingly, before taking any actions based upon such information, we encourage you to consult with the appropriate professionals. We do not provide any kind of medical/health advice.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DisclaimerPage;
