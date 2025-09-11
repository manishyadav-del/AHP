'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface BlogPost {
  blog_id: number;
  blog_title: string;
  blog_category_id: number;
  category_name?: string;
  blog_feature_image: string;
}

interface CategoryCard {
  name: string;
  image: string;
}

const HomePage: React.FC = () => {
  const [categories, setCategories] = useState<CategoryCard[]>([]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await fetch('/api/blogs');
        const data: BlogPost[] = await response.json();

        // Build category cards with image (use first blog's image per category)
        const categoryMap = new Map<string, string>();

        for (const blog of data) {
          const name = blog.category_name || 'Uncategorized';
          if (!categoryMap.has(name)) {
            categoryMap.set(name, blog.blog_feature_image); // Use first image
          }
        }
        const categoryCards: CategoryCard[] = Array.from(categoryMap).map(
          ([name, image]) => ({
            name,
            image,
          })
        );
        setCategories(categoryCards);
      } catch (err) {
        console.error('Failed to fetch blogs:', err);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen pt-0 px-2 sm:px-6 lg:px-8 font-sans antialiased">
      {/* Heading */}
      <div className="h-screen mb-4 max-w-[1400px] mx-auto px-4 flex-col justify-center ">
        <div className=" text-center mb-10">
          <p className="text-lg text-gray-500">Explore within...</p>
          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            CATEGORIES{' '}
            <span className="text-[#4ccbc4] font-bold">
              NAME
            </span>
          </h1>
        </div>

        {/* Categories Grid */}
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/category/${encodeURIComponent(
                (category.name ?? 'uncategorized').toLowerCase().replace(/\s+/g, '-')
              )}`}
              className="flex flex-col items-center justify-center px-4 py-5 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition"
            >
              <img
                src={category.image}
                alt={category.name || 'Category'}
                className="w-12 h-12 rounded-full object-cover mb-3 border border-gray-200"
                loading="lazy"
              />
              <span className="text-sm font-medium text-gray-700 text-center">
                {category.name || 'Uncategorized'}
              </span>
            </Link>

          ))}
        </div>
      </div>

    </div>
  );
};

export default HomePage;
