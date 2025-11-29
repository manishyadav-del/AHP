'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface Blog {
  blog_id: number;
  blog_title: string;
  blog_category_id: number;
  blog_feature_image: string;
}

interface Category {
  category_id: number;
  category_name: string;
  category_slug: string;
  blogs: Blog[];
}

interface CategoryCard {
  name: string;
  slug: string;
  image: string;
}

const HomePage: React.FC = () => {
  const [categories, setCategories] = useState<CategoryCard[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/category');
        const result = await response.json();

        // Map all categories, no filtering
        const categoryCards: CategoryCard[] = (result.data as Category[]).map(
          (category) => ({
            name: category.category_name,
            slug: category.category_slug,
            image:
              category.blogs[0]?.blog_feature_image,
          })
        );

        setCategories(categoryCards);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="pt-0 px-2 sm:px-6 lg:px-8 font-sans antialiased">
      {/* Heading */}
      <div className="mb-0 max-w-[1400px] mx-auto px-4 flex-col justify-center">
        <div className="text-center mb-10">
          <p className="text-lg text-gray-500">Explore within...</p>
          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            CATEGORIES{' '}
            <span className="text-[#4ccbc4] font-bold">NAME</span>
          </h1>
        </div>

        {/* Categories Grid */}
        <div className="max-screen mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="flex flex-col items-center justify-center px-4 py-5 bg-white rounded-lg shadow-md text-center hover:shadow-lg transition"
            >
              <Image
                src={category.image}
                alt={category.name}
                width={48}
                height={48}
                className="w-12 h-12 rounded-full object-cover mb-3 border border-gray-200"
                loading="lazy"
              />
              <span className="text-sm font-medium text-gray-700 text-center">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
