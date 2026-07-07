'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface Magazine {
  idMagazines: number;
  magazine_id: string;
  magazine_title: string;
  magazine_description: string;
  magazine_tags: string;
  magazine_cover_image: string | null;
  magazine_link: string;
  MagCloudLink: string;
  magazine_date: string;
  magazine_category: string;
  magazine_timestamp: string;
  magazine_slug: string;
  status: string;
}

const PLACEHOLDER_COVER = 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80';

export default function PublicationsShowcase({ heading, subheading }: { heading?: string; subheading?: string }) {
  const [magazines, setMagazines] = useState<Magazine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMagazines = async () => {
      try {
        const res = await fetch('/api/magazine');
        if (res.ok) {
          const data = await res.json();
          let list: Magazine[] = [];
          if (Array.isArray(data)) {
            list = data;
          } else if (data && typeof data === 'object') {
            list = (data as any).magazines || (data as any).data || [];
          }
          // Filter to show published only
          const published = list.filter((m: any) => m.magazine_slug && m.status !== 'DRAFT');
          setMagazines(published.slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to fetch magazines for showcase:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMagazines();
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
        <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
          {heading || 'Our Monthly Periodicals'}
        </h2>
        <p className="text-slate-500 text-sm md:text-base leading-relaxed">
          {subheading || 'Explore our latest health & wellness publications filled with expert insights, tips, and guidelines.'}
        </p>
        <div className="w-12 h-1 bg-gradient-to-r from-teal-500 to-emerald-500 mx-auto rounded-full mt-4" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse bg-white border border-slate-100 rounded-2xl p-4 space-y-4">
              <div className="h-64 bg-slate-200 rounded-xl w-full" />
              <div className="h-6 bg-slate-200 rounded w-3/4" />
              <div className="h-4 bg-slate-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : magazines.length === 0 ? (
        <div className="text-center py-12 text-slate-400 bg-white border border-dashed rounded-2xl max-w-xl mx-auto">
          📚 No publications available at the moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {magazines.map((mag) => {
            const coverImage = mag.magazine_cover_image || PLACEHOLDER_COVER;
            const readLink = `/publication`; // Link to publications page to view the list

            return (
              <div
                key={mag.magazine_id}
                className="group bg-white rounded-2xl border border-slate-100/80 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div className="p-4">
                  {/* Magazine Cover Wrapper */}
                  <div className="relative w-full h-[280px] overflow-hidden rounded-xl bg-slate-50 border border-slate-100 shadow-inner group-hover:scale-[1.02] transition-transform duration-300">
                    <Image
                      src={coverImage}
                      alt={mag.magazine_title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    
                    {/* Category badge */}
                    {mag.magazine_category && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider bg-teal-500 text-white rounded-full shadow-xs">
                        {mag.magazine_category}
                      </span>
                    )}
                  </div>

                  <div className="mt-5 space-y-2">
                    <h3 className="font-extrabold text-slate-800 text-base md:text-lg group-hover:text-teal-600 transition-colors line-clamp-1">
                      {mag.magazine_title}
                    </h3>
                    <p className="text-slate-500 text-xs md:text-sm leading-relaxed line-clamp-3 h-15">
                      {mag.magazine_description || 'Get expert insights on fitness, nutrition, mental health, and active lifestyles.'}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between mt-4">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    {mag.magazine_date ? new Date(mag.magazine_date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Monthly Issue'}
                  </span>
                  
                  <div className="flex gap-2">
                    {mag.MagCloudLink && (
                      <a
                        href={mag.MagCloudLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-extrabold uppercase rounded-lg shadow-sm transition"
                      >
                        Buy Print
                      </a>
                    )}
                    <Link
                      href={readLink}
                      className="px-3 py-1.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white text-[10px] font-extrabold uppercase rounded-lg shadow-sm transition"
                    >
                      Read Online
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="text-center mt-12">
        <Link
          href="/publication"
          className="inline-flex items-center gap-1.5 px-6 py-3 border border-teal-500 hover:bg-teal-50 text-teal-600 font-extrabold text-xs tracking-wider uppercase rounded-full shadow-xs transition-all duration-200 hover:-translate-y-0.5"
        >
          View All Publications <span className="text-sm">→</span>
        </Link>
      </div>
    </div>
  );
}
