"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Breadcrumbs from '@/components/Breadcrumbs';
import { usePageContent, useGlobalSettings, useGlobalBackend } from '@global/global-backend-next';
import { DynamicRenderer, SchemaScript, AnalyticsScripts } from '@global/global-backend-next';
import { globalBackendService } from '@/services/global-backend.service';

interface BlogPost {
  blog_id: number;
  blog_slug: string;
  blog_title: string;
  blog_description: string;
  blog_tag: string;
  blog_category_id: number;
  blog_feature_image: string;
  blog_content: string;
  blog_author: string;
  blog_date: string;
  formatted_blog_date?: string;
  status: string;
  category_name?: string;
}

interface HeroSectionProps {
  content: {
    title?: string;
    subtitle?: string;
  };
  settings: {
    background?: string;
  };
}

interface FeatureGridProps {
  content: {
    features?: string[];
  };
}

// Define custom components mapping for Contact dynamic template
const customComponents = {
  HeroSection: ({ content, settings }: HeroSectionProps) => (
    <section className="py-12 px-6 text-center rounded-xl mb-8" style={{ backgroundColor: settings?.background || '#f9fafb' }}>
      <h1 className="text-3xl font-extrabold text-gray-900">{content?.title}</h1>
      <p className="text-lg text-gray-600 mt-2">{content?.subtitle}</p>
    </section>
  ),
  FeatureGrid: ({ content }: FeatureGridProps) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
      {content?.features?.map((item: string, i: number) => (
        <div key={i} className="p-4 bg-white rounded-lg border shadow-sm">
          {item}
        </div>
      ))}
    </div>
  ),
};

// Reusable component for the social media icons
const SocialIcons = ({ settings }: { settings: any }) => {
  const contactSocials = settings?.contactDetails?.socials 
    ? Object.entries(settings.contactDetails.socials)
        .filter(([_, url]) => !!url)
        .map(([platform, url]) => ({ platform, url: url as string }))
    : [];
  const contactCustomSocials = settings?.contactDetails?.customSocials 
    ? settings.contactDetails.customSocials.map((cs: any) => ({ platform: cs.platform, url: cs.url }))
    : [];
  
  const socialsToDisplay = (contactSocials.length > 0 || contactCustomSocials.length > 0)
    ? [...contactSocials, ...contactCustomSocials]
    : [
        { platform: 'facebook', url: 'https://www.facebook.com/ahealthplace/' },
        { platform: 'instagram', url: 'https://www.instagram.com/ahealthplace/' },
        { platform: 'linkedin', url: 'https://www.linkedin.com/company/a-health-place/' },
        { platform: 'youtube', url: 'https://www.youtube.com/@ahealthplace/shorts' }
      ];

  const getSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p === 'facebook') return (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 5.109 3.73 9.351 8.583 9.941V14.18H7.31v-2.18h3.273V9.73c0-3.238 1.977-5.006 4.87-5.006 1.385 0 2.57.103 2.91.148v3.352h-1.99c-1.57 0-1.876.748-1.876 1.84v2.446h3.754l-.6 3.12h-3.154V21.941c4.853-.59 8.583-4.832 8.583-9.941 0-5.523-4.477-10-10-10z" />
      </svg>
    );
    if (p === 'instagram') return (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.585.016 4.85.07c3.251.148 4.793 1.69 4.939 4.94.054 1.264.07 1.646.07 4.85s-.016 3.585-.07 4.85c-.148 3.251-1.69 4.793-4.94 4.939-1.265.054-1.646.07-4.85.07s-3.585-.016-4.85-.07c-3.251-.148-4.793-1.69-4.939-4.94-.054-1.265-.07-1.646-.07-4.85s.016-3.585.07-4.85c.148-3.251 1.69-4.793 4.94-4.939 1.265-.054 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.201-6.78 2.623-6.981 6.981-.058 1.28-.072 1.688-.072 4.947s.014 3.667.072 4.947c.201 4.358 2.623 6.78 6.981 6.981 1.28.058 1.688.072 4.947.072s3.667-.014 4.947-.072c4.358-.201 6.78-2.623 6.981-6.981.058-1.28.072-1.688.072-4.947s-.014-3.667-.072-4.947c-.201-4.358-2.623-6.78-6.981-6.981-1.28-.058-1.688-.072-4.947-.072zm0 5.867a6.133 6.133 0 100 12.267 6.133 6.133 0 000-12.267zm0 10.133a4 4 0 110-8 4 4 0 010 8zm6.54-10.92a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z" />
      </svg>
    );
    if (p === 'linkedin') return (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.769s.784-1.769 1.75-1.769c.966 0 1.75.79 1.75 1.769s-.783 1.769-1.75 1.769zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      </svg>
    );
    if (p === 'youtube') return (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.615 3.184c-1.121-.081-2.19-.153-3.21-.194-1.229-.053-2.483-.081-3.775-.081s-2.546.028-3.775.081c-1.02.041-2.089.113-3.21.194-2.553.183-4.52 1.942-4.664 4.495-.08 1.439-.125 2.946-.125 4.498s.045 3.059.125 4.498c.144 2.553 2.111 4.312 4.664 4.495 1.121.081 2.19.153 3.21.194 1.229.053 2.483.081 3.775.081s2.546-.028 3.775-.081c1.02-.041 2.089-.113 3.21-.194 2.553-.183 4.52-1.942 4.664-4.495.08-1.439.125-2.946.125-4.498s-.045-3.059-.125-4.498c-.144-2.553-2.111-4.312-4.664-4.495zM9 16.32v-8.64l6.236 4.32-6.236 4.32z" />
      </svg>
    );
    if (p === 'twitter' || p === 'x') return (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
      </svg>
    );
  };

  const getBgColor = (platform: string) => {
    const p = platform.toLowerCase();
    if (p === 'facebook') return 'bg-blue-600 hover:bg-blue-700';
    if (p === 'instagram') return 'bg-pink-500 hover:bg-pink-600';
    if (p === 'linkedin') return 'bg-blue-800 hover:bg-blue-900';
    if (p === 'youtube') return 'bg-red-600 hover:bg-red-700';
    if (p === 'twitter' || p === 'x') return 'bg-slate-900 hover:bg-slate-800';
    if (p === 'tiktok') return 'bg-black hover:bg-slate-900';
    return 'bg-teal-500 hover:bg-teal-600';
  };

  return (
    <div className="flex flex-wrap gap-3">
      {socialsToDisplay.map((s, idx) => (
        <a
          key={idx}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={s.platform}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-white transition-all transform hover:scale-110 shadow-md ${getBgColor(s.platform)}`}
        >
          {getSocialIcon(s.platform)}
        </a>
      ))}
    </div>
  );
};

const ContactUsPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  const [status, setStatus] = useState<string | null>(null);
  const [magazines, setMagazines] = useState<BlogPost[]>([]);
  const [isLoadingBlogs, setIsLoadingBlogs] = useState(true);
  const [blogsError, setBlogsError] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);

  const fetchSubmissions = async () => {
    try {
      const res = await fetch('/api/contact');
      if (res.ok) {
        const data = await res.json();
        if (data.submissions) {
          setSubmissions(data.submissions);
        }
      }
    } catch (err) {
      console.error('Failed to fetch contact submissions:', err);
    }
  };

  const sdk = useGlobalBackend();
  const { page, loading: loadingCms } = usePageContent(sdk, '/contact');
  const { settings } = useGlobalSettings(sdk);

  // useEffect hook to fetch data from the backend
  useEffect(() => {
    const fetchMagazines = async () => {
      try {
        const globalBlogs = await globalBackendService.getAllBlogs();
        if (globalBlogs.length > 0) {
          const mappedBlogs: BlogPost[] = globalBlogs.map(blog => ({
            blog_id: parseInt(blog.id) || 0,
            blog_slug: blog.slug,
            blog_title: blog.title,
            blog_description: blog.description,
            blog_tag: '',
            blog_category_id: parseInt(blog.categoryId) || 0,
            blog_feature_image: blog.featureImage,
            blog_content: blog.content,
            blog_author: blog.author,
            blog_date: blog.date,
            status: blog.status,
            category_name: blog.categoryName || 'General',
          }));
          setMagazines(mappedBlogs);
        } else {
          const res = await fetch('/api/blogs');
          if (!res.ok) throw new Error('Failed to fetch');
          const data = await res.json();

          if (!Array.isArray(data)) {
            throw new Error('Unexpected data format');
          }

          setMagazines(data);
        }
      } catch (err) {
        console.error('Failed to fetch magazines:', err);
        setBlogsError('Failed to load recent posts.');
      } finally {
        setIsLoadingBlogs(false);
      }
    };

    fetchMagazines();
    fetchSubmissions();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        setStatus('Your message has been sent!');
        setFormData({ name: '', email: '', phone: '', message: '' });
        fetchSubmissions();

        setTimeout(() => {
          setStatus('');
        }, 3000);
      } else {
        setStatus(`Error: ${result.error || 'Something went wrong'}`);

        setTimeout(() => {
          setStatus('');
        }, 3000);
      }
    } catch (error) {
      console.error('Submission failed:', error);
      setStatus('Something went wrong. Please try again later.');
    }
  };

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Contact Us', href: '/contact' },
  ];

  if (loadingCms) {
    return <div className="p-12 text-center text-lg text-gray-500">Loading contact...</div>;
  }

  const hasCmsSections = page?.sections_rel && Array.isArray(page.sections_rel) && page.sections_rel.length > 0;

  return (
    <>
      {/* Auto-inject analytics trackers (GA, Microsoft Clarity, FB Pixel, etc.) */}
      {settings && <AnalyticsScripts settings={settings} />}
      {/* Render dynamic Schema LD+JSON scripts */}
      {page?.seo && <SchemaScript schema={page.seo.llmTxt} />}

      <div className="min-h-screen py-23 px-4 sm:px-6 lg:px-8 font-sans antialiased">
        <div className="container mx-auto max-w-[1400px]">
          {hasCmsSections ? (
            <main className="flex-1 bg-white p-8 md:p-12 lg:p-16">
              <Breadcrumbs breadcrumbs={breadcrumbs} />
                <div className="mb-8 text-center">
                  <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight gradient-text">
                    Contact Us
                  </h1>
                  <div className="w-24 h-1 bg-[#4ccbc4] mx-auto rounded-full mt-4"></div>
                </div>
              <DynamicRenderer 
                sections={page?.sections_rel} 
                components={customComponents} 
              />
            </main>
          ) : (
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
              <main className="flex-1 bg-white rounded-3xl border border-slate-100 p-8 md:p-12 lg:p-16 shadow-xl shadow-slate-100/40">
                <Breadcrumbs breadcrumbs={breadcrumbs} />

                <div className="mt-6 mb-8">
                  <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                    Get in <span className="bg-gradient-to-r from-teal-500 to-emerald-500 bg-clip-text text-transparent">Touch</span>
                  </h1>
                  <p className="mt-3 text-slate-500 text-lg leading-relaxed">
                    Have questions about health policies, claims, or coverage? Use the form below or reach out directly. We're here to help.
                  </p>
                </div>

                {/* Interactive Contact Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
                  {(() => {
                    const emailContact = settings?.contactDetails?.emails?.[0]?.address || settings?.contacts?.find((c: any) => c.type?.toLowerCase() === 'email' || c.label?.toLowerCase() === 'email')?.value || 'info@ahealthplace.com';
                    const phoneContact = settings?.contactDetails?.phones?.[0]?.number || settings?.contacts?.find((c: any) => c.type?.toLowerCase() === 'phone' || c.label?.toLowerCase() === 'phone')?.value || '+1-786-371-2232';

                    return (
                      <>
                        <a href={`mailto:${emailContact}`} className="flex items-center gap-4 p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-teal-200 transition-all group">
                          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div>
                            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Email Us</span>
                            <span className="font-semibold text-slate-800 break-all">{emailContact}</span>
                          </div>
                        </a>

                        <a href={`tel:${phoneContact.replace(/[^\d+]/g, '')}`} className="flex items-center gap-4 p-5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-teal-200 transition-all group">
                          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                          </div>
                          <div>
                            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Call Us</span>
                            <span className="font-semibold text-slate-800">{phoneContact}</span>
                          </div>
                        </a>
                      </>
                    );
                  })()}
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-slate-700 font-semibold mb-2 text-sm">Full Name</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-500 transition-all duration-300 placeholder-slate-400"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-slate-700 font-semibold mb-2 text-sm">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john@example.com"
                        className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-500 transition-all duration-300 placeholder-slate-400"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-slate-700 font-semibold mb-2 text-sm">Your Message</label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows={5}
                      placeholder="Tell us how we can help you..."
                      className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-100 focus:border-teal-500 transition-all duration-300 placeholder-slate-400"
                      required
                    ></textarea>
                  </div>

                  {status && (
                    <div className="p-4 bg-teal-50 text-teal-800 border border-teal-100 rounded-xl text-center font-medium">
                      {status}
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full md:w-auto px-10 py-4 bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-bold rounded-full shadow-lg shadow-teal-500/20 hover:shadow-xl hover:shadow-teal-500/30 transform hover:-translate-y-0.5 hover:scale-[1.02] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-teal-200 cursor-pointer"
                    >
                      Send Message
                    </button>
                  </div>
                </form>

                {/* Physical Address & Business Hours */}
                {((settings?.contactDetails?.addresses && settings.contactDetails.addresses.some((a: any) => a.line1)) || 
                  (settings?.contactDetails?.businessHours && settings.contactDetails.businessHours.length > 0)) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 pt-8 border-t border-slate-100">
                    {/* Office Locations */}
                    {settings.contactDetails.addresses && settings.contactDetails.addresses.some((a: any) => a.line1) && (
                      <div className="space-y-4">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Our Locations
                        </h3>
                        <div className="space-y-4">
                          {settings.contactDetails.addresses.filter((a: any) => a.line1).map((addr: any, idx: number) => (
                            <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-teal-200 transition-all flex gap-4">
                              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                              </div>
                              <div>
                                {addr.label && <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{addr.label}</span>}
                                <p className="font-semibold text-slate-800 text-sm">{addr.line1}</p>
                                {addr.line2 && <p className="text-slate-600 text-sm">{addr.line2}</p>}
                                <p className="text-slate-500 text-sm">
                                  {[addr.city, addr.state, addr.postalCode].filter(Boolean).join(', ')}
                                </p>
                                {addr.country && <p className="text-slate-400 text-xs mt-0.5">{addr.country}</p>}
                                {settings?.contactDetails?.maps?.directionsUrl && (
                                  <a 
                                    href={settings.contactDetails.maps.directionsUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="inline-flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 font-bold mt-2.5 transition-colors"
                                  >
                                    Get Directions <span>→</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Business Hours */}
                    {settings.contactDetails.businessHours && settings.contactDetails.businessHours.length > 0 && (
                      <div className="space-y-4">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Business Hours
                        </h3>
                        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 divide-y divide-slate-200/60 shadow-xs">
                          {settings.contactDetails.businessHours.map((bh: any, idx: number) => (
                            <div key={idx} className="flex justify-between py-2.5 text-xs font-semibold text-slate-700 first:pt-0 last:pb-0">
                              <span className="text-slate-500">{bh.day}</span>
                              <span>
                                {bh.closed ? (
                                  <span className="text-red-500 bg-red-50/80 px-2 py-0.5 rounded-lg text-[10px] font-bold tracking-wide">Closed</span>
                                ) : (
                                  <span className="text-slate-800">{bh.open} - {bh.close}</span>
                                )}
                              </span>
                            </div>
                          ))}
                          {settings.contactDetails.timezone && (
                            <div className="pt-3 flex items-center justify-end gap-1 text-slate-400 text-[10px] font-semibold">
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              Timezone: {settings.contactDetails.timezone}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Google Maps embed */}
                {settings?.contactDetails?.maps?.embedUrl && (
                  <div className="mt-10 rounded-3xl overflow-hidden border border-slate-100 shadow-xl shadow-slate-100/40 h-80 w-full relative group">
                    <iframe
                      src={settings.contactDetails.maps.embedUrl}
                      className="w-full h-full border-0 grayscale hover:grayscale-0 transition-all duration-500"
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}

                <div className="mt-12 pt-8 border-t border-slate-100 text-xs text-slate-400 text-center">
                  <p>
                    Published By : DO IT FOR ME LLC : 30 N Gould St, #24999, Sheridan, WY 82801
                  </p>
                </div>
              </main>

              <aside className="w-full lg:w-[400px] flex flex-col gap-8">
                {/* Recent Submissions Card */}
                <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xl shadow-slate-100/40">
                  <h2 className="text-xl font-bold text-slate-900 mb-2">Recent Enquiries</h2>
                  <p className="text-slate-500 text-sm mb-6">Latest queries submitted by our community visitors.</p>
                  <div className="flex flex-col gap-4">
                    {submissions.length === 0 ? (
                      <span className="text-gray-400 text-sm">No enquiries submitted yet. Be the first!</span>
                    ) : (
                      submissions.map((sub, idx) => (
                        <div key={sub.id || idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-1.5">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-sm text-slate-800">{sub.name}</span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {sub.created_at ? new Date(sub.created_at).toLocaleDateString() : 'Just now'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 italic line-clamp-2 leading-relaxed">
                            "{sub.message}"
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Social Card */}
                <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xl shadow-slate-100/40">
                  <h2 className="text-xl font-bold text-slate-900 mb-2">Follow Our Channels</h2>
                  <p className="text-slate-500 text-sm mb-6">Stay up to date with the latest wellness articles and announcements.</p>
                  <SocialIcons settings={settings} />
                </div>

                {/* Recent Posts Card */}
                <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xl shadow-slate-100/40 flex-1">
                  <h2 className="text-xl font-bold text-slate-900 mb-6">Recent Articles</h2>
                  {isLoadingBlogs ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="flex gap-3 animate-pulse">
                          <div className="w-16 h-16 bg-slate-200 rounded-xl"></div>
                          <div className="flex-1 py-1 space-y-2">
                            <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                            <div className="h-2 bg-slate-200 rounded w-1/2"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : blogsError ? (
                    <p className="text-sm text-red-500">{blogsError}</p>
                  ) : (
                    <div className="space-y-5">
                      {magazines.slice(0, 4).map((post, idx) => (
                        <Link
                          key={post.blog_id || post.blog_slug || idx}
                          href={`/blogs/${post.blog_slug}`}
                          className="flex items-center gap-4 group p-2 -mx-2 rounded-2xl hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-slate-100 relative">
                            <Image
                              src={post.blog_feature_image || '/technology.jpg'}
                              alt={post.blog_title}
                              fill
                              sizes="64px"
                              className="object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-slate-800 group-hover:text-teal-600 transition-colors line-clamp-2 leading-snug">
                              {post.blog_title}
                            </h3>
                            <span className="block text-xs text-slate-400 mt-1">
                              {new Date(post.blog_date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
      <style jsx>{`
        @keyframes fadeInOut {
          0%, 100% { opacity: 0; transform: translate(-50%, 20px); }
          10%, 90% { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fadeInOut {
          animation: fadeInOut 5s ease-in-out forwards;
        }
      `}</style>
    </>
  );
};

export default ContactUsPage;
