'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Breadcrumbs from '@/components/Breadcrumbs';

// Interface for a blog post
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
}

const BlogsPage: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [categories, setCategories] = useState<string[]>(['All']);

  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -200 : 200,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    const fetchBlogs = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/blogs');
        if (!response.ok) throw new Error('Failed to fetch blog posts.');

        const data: BlogPost[] = await response.json();
        const formattedData = data.map((blog) => ({
          ...blog,
          formatted_blog_date: new Date(blog.blog_date).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          }),
        }));

        setBlogs(formattedData);
      } catch (err) {
        console.error('Failed to fetch blog posts:', err);
        setError('Failed to load blog posts. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  useEffect(() => {
    if (blogs.length > 0) {
      const uniqueCategories = ['All', ...new Set(blogs.map(blog => blog.blog_title))];
      setCategories(uniqueCategories);
    }
  }, [blogs]);

  useEffect(() => {
    setFilteredBlogs(
      selectedCategory === 'All'
        ? blogs
        : blogs.filter(blog => blog.blog_title === selectedCategory)
    );
  }, [blogs, selectedCategory]);

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Blogs', href: '/blogs' },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-23 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="container mx-auto max-w-[1400px] flex flex-col gap-12">
        <main className="flex-1 bg-white rounded-2xl shadow-2xl p-8 md:p-12 lg:p-16 border border-gray-100 ">
          <Breadcrumbs breadcrumbs={breadcrumbs} />



          {/* Category Filter Section */}
          <div className="mb-8 flex items-center justify-center gap-4">
            {/* Left Arrow */}
            <button
              type="button"
              className="p-2 rounded-full border border-green-500 text-green-600 hover:bg-green-100 transition"
              onClick={() => scroll('left')}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Scrollable Category Buttons */}
            <div
              ref={scrollRef}
              className="flex overflow-x-auto no-scrollbar space-x-2 w-full max-w-6xl px-2"
            >
              {categories.map((category, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedCategory(category)}
                  className={`whitespace-nowrap px-4 py-2 text-sm font-medium rounded-full transition-colors duration-200
                      ${selectedCategory === category
                      ? 'bg-gray-800 text-white shadow-lg'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                  {category}
                </button>
              ))}
            </div>


            {/* Right Arrow */}
            <button
              type="button"
              className="p-2 rounded-full border border-green-500 text-green-600 hover:bg-green-100 transition"
              onClick={() => scroll('right')}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Blogs Section */}
          <div className="mb-8 flex flex-col items-center justify-center text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight">Our Blog</h1>
            <p className="mt-4 text-gray-600 text-lg">
              Explore our latest articles, guides, and insights on health and wellness.
            </p>
          </div>
          <section className="mb-2">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm animate-pulse"
                  >
                    <div className="w-full h-48 bg-gray-200 rounded-t-xl"></div>
                    <div className="p-6 space-y-4">
                      <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="h-4 bg-gray-300 rounded w-1/3"></div>
                        <div className="h-8 bg-gray-400 rounded w-24"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredBlogs.map((blog) => (
                  <div
                    key={blog.blog_id}
                    className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
                  >
                    <Link href={`/blogs/${blog.blog_slug}`} className="block">
                      <Image
                        src={blog.blog_feature_image}
                        alt={blog.blog_title}
                        width={400}
                        height={250}
                        className="w-full h-48 object-cover rounded-t-xl"
                      />
                    </Link>
                    <div className="p-6 flex flex-col justify-between">
                      <div>
                        {/* <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">{blog.blog_tag}</p> */}
                        <Link href={`/blogs/${blog.blog_slug}`} className="block">
                          <h3 className="text-xl font-bold text-gray-900 leading-tight hover:text-blue-600 transition-colors">{blog.blog_tag}</h3>
                        </Link>
                        {/* <p className="mt-4 text-sm text-gray-600 line-clamp-3">
                          {blog.blog_description}
                        </p> */}
                      </div>
                      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-gray-500 space-y-2 sm:space-y-0">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                            BY {blog.blog_author}
                          </span>
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                              <path
                                fill="currentColor"
                                d="M12 8a1 1 0 011 1v3.586l2.707 2.707a1 1 0 01-1.414 1.414l-3-3A1 1 0 0111 13V9a1 1 0 011-1zm0-6C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z"
                              />
                            </svg>
                            {blog.formatted_blog_date}
                          </span>
                        </div>
                        <Link
                          href={`/blogs/${blog.blog_slug}`}
                          className="inline-block px-4 py-2 text-sm font-semibold text-white bg-gray-800 rounded-md hover:bg-gray-700 transition-colors"
                        >
                          READ MORE
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default BlogsPage;
