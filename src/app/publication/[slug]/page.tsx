'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';

// Define a type for magazine rows (adjust fields based on your DB schema)
interface Magazine {
  idMagazines: number;
  magazine_slug: string;
  magazine_title: string;
  magazine_description: string;
  magazine_tags: string;
  magazine_cover_image: string;
  magazine_link: string;
  magazine_date: string; // ISO string
  magazine_category: string;
  magazine_timestamp: string; // ISO string
  MagCloudLink: string;
  status: number;
  pdf_url?: string;
  featured_articles?: string;
}

const MagazineDetailPage = () => {
  const { slug } = useParams();
  const [magazine, setMagazine] = useState<Magazine | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMagazine = async () => {
      try {
        const res = await fetch(`/api/magazine/${slug}`);
        if (!res.ok) throw new Error('Failed to fetch magazine');
        const data = await res.json();
        setMagazine(data);
      } catch (err) {
        console.error('Error loading magazine:', err);
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchMagazine();
  }, [slug]);

  if (loading) {
    return <div className="p-6 text-lg">Loading magazine...</div>;
  }

  if (!magazine) {
    return <div className="p-6 text-lg text-red-600">Magazine not found.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-38">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6 mb-10">
        {/* Cover Image */}
        <div className="w-full md:w-1/4 shadow border-1 rounded overflow-hidden relative">

           <img
            src={magazine.magazine_cover_image || "/Logo-Main.png"}
            alt={magazine.magazine_title}
            className="w-full h-full object-cover shadow"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/Logo-Main.png";
            }}
          />
          <div className="p-0">
          <a
            href={magazine.MagCloudLink} // Replace if dynamic
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-white bg-red-600 px-4 py-2 rounded font-semibold hover:bg-red-700 transition"
          >
            Find Out More on MagCloud
          </a>
         </div>

        </div>

        {/* Magazine Description */}
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-bold mb-4">{magazine.magazine_title}</h1>
          <div className="prose max-w-none text-gray-800" dangerouslySetInnerHTML={{ __html: magazine.magazine_description }} />
          <p className="mt-6 text-sm text-gray-500 italic">
            Published on{' '}
            {new Date(magazine.magazine_date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: '2-digit',
            })}
          </p>
        </div>
      </div>

      {/* Embedded PDF Preview / MagCloud link Section */}
      {magazine.pdf_url ? (
        <div className="w-full aspect-[3/2] rounded-2xl shadow-md overflow-hidden border border-slate-200 bg-slate-50">
          <iframe
            src={
              magazine.pdf_url.startsWith('http')
                ? `https://docs.google.com/gview?url=${encodeURIComponent(magazine.pdf_url)}&embedded=true`
                : magazine.pdf_url
            }
            title="Magazine PDF"
            className="w-full h-full"
            frameBorder="0"
            allowFullScreen
          ></iframe>
        </div>
      ) : magazine.MagCloudLink ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-4">
          <h3 className="text-xl font-bold text-red-800">Available on MagCloud</h3>
          <p className="text-sm text-red-600 max-w-lg mx-auto">
            You can read this magazine issue and buy print or digital copies directly on MagCloud.
          </p>
          <a
            href={magazine.MagCloudLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition shadow-md"
          >
            Open on MagCloud ↗
          </a>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-2xl p-12 text-center text-gray-500 bg-slate-50">
          <p className="text-sm">No PDF preview or link available for this issue.</p>
        </div>
      )}

      {/* Featured Articles Section */}
      <h2 className="text-2xl font-bold mt-12 mb-4">Featured Articles</h2>
      {magazine.featured_articles ? (
        <div 
          className="prose max-w-none text-gray-800 bg-slate-50 border border-slate-100 rounded-2xl p-6 shadow-xs"
          dangerouslySetInnerHTML={{ __html: magazine.featured_articles }}
        />
      ) : (
        <div className="border border-slate-200 rounded-2xl p-8 text-center text-gray-400 bg-slate-50 text-sm">
          No featured articles listed for this issue.
        </div>
      )}
    </div>
  );
};

export default MagazineDetailPage;
