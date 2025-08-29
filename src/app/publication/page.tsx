'use client';

import React, { useState } from 'react';
import Image from 'next/image';

type Publication = {
  month: string;
  year: string;
  image: string;
  alt: string;
};

const publications: Publication[] = [
  {
    month: 'August',
    year: '2025',
    image: 'https://ahealthplace.com/wp-content/uploads/2025/08/August_AHP_Front_Cover-232x300.png', // Replace this
    alt: 'August AHP Front Cover',
  },
  {
    month: 'July',
    year: '2025',
    image: 'https://ahealthplace.com/wp-content/uploads/2025/07/July_AHP_Front_Cover-232x300.jpg', // Replace this
    alt: 'July AHP Front Cover',
  },
  {
    month: 'June',
    year: '2025',
    image: 'https://ahealthplace.com/wp-content/uploads/2025/06/June_AHP_Front_Cover-232x300.jpg', // Replace this
    alt: 'June AHP Front Cover',
  },
  {
    month: 'May',
    year: '2025',
    image: 'https://ahealthplace.com/wp-content/uploads/2025/05/AHP-Front-Cover-232x300.jpg', // Replace this
    alt: 'May AHP Front Cover',
  },
  {
    month: 'April',
    year: '2025',
    image: 'https://ahealthplace.com/wp-content/uploads/2025/04/April_AHP_Front_Cover-232x300.jpg', // Replace this
    alt: 'April AHP Front Cover',
  },
   {
    month: 'March',
    year: '2025',
    image: 'https://ahealthplace.com/wp-content/uploads/2025/03/March_AHP_Front_Cover-232x300.jpg', // Replace this
    alt: 'April AHP Front Cover',
  },
   {
    month: 'February',
    year: '2025',
    image: 'https://ahealthplace.com/wp-content/uploads/2025/04/April_AHP_Front_Cover-232x300.jpg', // Replace this
    alt: 'April AHP Front Cover',
  },
   {
    month: 'January',
    year: '2025',
    image: 'https://ahealthplace.com/wp-content/uploads/2025/04/April_AHP_Front_Cover-232x300.jpg', // Replace this
    alt: 'April AHP Front Cover',
  },
   {
    month: 'december',
    year: '2024',
    image: 'https://ahealthplace.com/wp-content/uploads/2025/04/April_AHP_Front_Cover-232x300.jpg', // Replace this
    alt: 'April AHP Front Cover',
  },
];

export default function PublicationsPage() {
    const [visibleCount, setVisibleCount] = useState(6);
    const handleLoadMore = () => {
        setVisibleCount((prev) => prev + 6)
    }
  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-2xl text-gray-800 mb-10 ">
        A Health Place Publishes Monthly Periodicals
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-12">
        {publications.slice(0, visibleCount).map((pub, index) => (
          <div key={index} className="text-center">
            <h2 className="text-2xl font-semibold mb-4">
              {pub.month} {pub.year}
            </h2>
            <div className="relative w-full h-80 mx-auto">
              <Image
                src={pub.image}
                alt={pub.alt}
                fill
                className="object-contain rounded shadow hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
          </div>
        ))}
      </div>

      {visibleCount < publications.length && (
        <div className="mt-10 text-center">
            <button 
            onClick={handleLoadMore}
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
            Load More
            </button>
        </div>
      )}
    </main>
  );
}
