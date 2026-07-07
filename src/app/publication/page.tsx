'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

type Magazine = {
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
};

const PLACEHOLDER_COVER = 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80';

const getMagazineList = (data: unknown): Magazine[] => {
  if (Array.isArray(data)) return data as Magazine[];
  if (data && typeof data === 'object') {
    const maybeWrapped = data as { magazines?: unknown; data?: unknown };
    if (Array.isArray(maybeWrapped.magazines)) return maybeWrapped.magazines as Magazine[];
    if (Array.isArray(maybeWrapped.data)) return maybeWrapped.data as Magazine[];
  }
  return [];
};

export default function PublicationsPage() {
  const [visibleCount, setVisibleCount] = useState(6);
  const [magazines, setMagazines] = useState<Magazine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMagazines = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/magazine', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to fetch magazines.');
        const data: unknown = await res.json();
        // Filter: only show published magazines with a valid slug
        const all = getMagazineList(data).filter(
          (m) => m.magazine_slug && m.status !== 'DRAFT'
        );
        setMagazines(all);
      } catch (err) {
        console.error('Failed to fetch magazines:', err);
        setMagazines([]);
        setError('Failed to load publications. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchMagazines();
  }, []);

  const handleLoadMore = () => setVisibleCount((prev) => prev + 6);

  return (
    <main className="max-w-7xl mx-auto px-4 pt-32 pb-16 bg-white text-gray-800">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-[#4ccbc4] mb-2">
          A Health Place Monthly Periodicals
        </h1>
        <p className="text-gray-500 text-base">
          Explore our curated collection of health &amp; wellness publications.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse text-center">
              <div className="h-5 bg-gray-200 mb-4 w-1/2 mx-auto rounded" />
              <div className="relative w-full h-80 mx-auto bg-gray-200 rounded-xl shadow" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-red-500 text-base">{error}</p>
        </div>
      ) : magazines.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📖</div>
          <h2 className="text-xl font-bold text-gray-700 mb-2">No Publications Yet</h2>
          <p className="text-gray-400">Check back soon for our latest health periodicals.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10">
            {magazines.slice(0, visibleCount).map((mag, index) => {
              const coverSrc = mag.magazine_cover_image || PLACEHOLDER_COVER;
              return (
                <div
                  key={mag.idMagazines || mag.magazine_id || index}
                  className="group text-center"
                >
                  <h2 className="text-lg font-bold text-gray-700 mb-3">
                    {new Date(mag.magazine_date).toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </h2>
                  <Link href={`/publication/${mag.magazine_slug}`}>
                    <div className="relative w-full h-80 mx-auto cursor-pointer rounded-xl overflow-hidden shadow-md group-hover:shadow-xl transition-shadow duration-300">
                      <img
                        src={coverSrc}
                        alt={mag.magazine_title || 'Magazine cover'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = PLACEHOLDER_COVER;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                        <p className="text-white text-sm font-bold text-left line-clamp-2">
                          {mag.magazine_title}
                        </p>
                      </div>
                    </div>
                  </Link>
                  {mag.magazine_category && (
                    <span className="inline-block mt-3 text-xs font-medium text-[#4ccbc4] bg-teal-50 px-3 py-1 rounded-full">
                      {mag.magazine_category}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {visibleCount < magazines.length && (
            <div className="mt-12 text-center">
              <button
                onClick={handleLoadMore}
                className="px-8 py-3 bg-[#4ccbc4] text-white font-bold rounded-full hover:bg-teal-500 transition-all shadow-md hover:shadow-lg"
              >
                Load More Issues
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
