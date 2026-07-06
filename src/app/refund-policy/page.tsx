'use client';

import React, { useEffect, useState } from 'react';
import Breadcrumbs from '@/components/Breadcrumbs'; 
import { globalBackendClient } from '@/lib/global-backend';

interface LegalPageContent {
  title?: string;
  content?: string;
}

const RefundPolicyPage: React.FC = () => {
  const [cmsPage, setCmsPage] = useState<LegalPageContent | null>(null);

  useEffect(() => {
    async function fetchRefund() {
      try {
        console.log('[RefundPolicyPage] Fetching refund policy from CMS...');
        const data = await globalBackendClient.getLegalPage('refund');
        console.log('[RefundPolicyPage] Received data from CMS:', data);
        if (data && data.content) {
          setCmsPage(data);
        } else {
          console.warn('[RefundPolicyPage] CMS page data is empty or missing content field:', data);
        }
      } catch (err) {
        console.error('[RefundPolicyPage] Failed to fetch refund policy from CMS:', err);
      }
    }
    fetchRefund();
  }, []);

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Refund Policy', href: '/refund-policy' },
  ];

  return (
    <div className="bg-gray-50 py-23 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="container mx-auto max-w-[1400px] bg-white rounded-lg shadow-md p-8 md:p-12">
        {/* Breadcrumb Trail */}
        <Breadcrumbs breadcrumbs={breadcrumbs} />

        {/* Title Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-gray-900 leading-tight">
            {cmsPage?.title || 'Refund Policy'}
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
                Thank you for choosing ahealthplace. If you are not entirely satisfied with your purchase, we're here to help.
              </p>
            </div>

            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-800 mb-2">Refund Eligibility</h2>
              <p className="text-gray-600 leading-relaxed">
                You have 30 calendar days to claim a refund for a service from the date you purchased it. To be eligible for a refund, your request must be accompanied by proof of purchase and a valid reason.
              </p>
            </div>

            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-800 mb-2">Contact Us</h2>
              <p className="text-gray-600 leading-relaxed">
                If you have any questions on how to request a refund, please contact our support team at info@ahealthplace.com.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RefundPolicyPage;
