'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import type { Publication } from '@/data/publications';
import allPublications from '@/data/publications';

export default function PublicationsPage() {
  const [visibleCount, setVisibleCount] = useState(6);
  const [publications, setPublications] = useState<Publication[]>([]);

  useEffect(() => {
    // Simulate fetch delay
    const fetchPublications = () => {
      setTimeout(() => {
        setPublications(allPublications);
      },100); // simulate delay
    };
    fetchPublications();
  }, []);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 6);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-2xl text-gray-800 mb-10">
        A Health Place Publishes Monthly Periodicals
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-12">
        {publications.slice(0, visibleCount).map((pub, index) => (
          <div key={index} className="text-center">
            <h2 className="text-2xl font-semibold mb-4">
              {pub.month} {pub.year}
            </h2>
            <div className="relative w-full h-80 mx-auto">
              <a href={pub.href}>
                <Image
                src={pub.image}
                alt={pub.alt}
                fill
                className="object-contain rounded shadow hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              </a>
            </div>
          </div>
        ))}
      </div>

      {visibleCount < publications.length && (
        <div className="mt-10 text-center">
          <button
            onClick={handleLoadMore}
            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-700 transition"
          >
            Load More
          </button>
        </div>
      )}
    </main>
  );
};
