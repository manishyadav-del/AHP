'use client';

import React, { useState, useEffect } from 'react';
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
  blog_date: string; // This comes from the API
  formatted_blog_date?: string; // This will be set in the frontend
  status: string;
}


const BlogsPage: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [categories, setCategories] = useState<string[]>(['All']); // Dynamically set categories

  // useEffect to fetch blog data from the backend
 useEffect(() => {
  const fetchBlogs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/blogs');
      if (!response.ok) {
        throw new Error('Failed to fetch blog posts.');
      }
      const data: BlogPost[] = await response.json();

      // Log the fetched data to confirm it's correct
      console.log('Fetched blogs:', data);

      // Format the blog_date into formatted_blog_date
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


  // Set categories dynamically based on fetched blogs
  useEffect(() => {
    if (blogs.length > 0) {
      const uniqueCategories = ['All', ...new Set(blogs.map(blog => blog.blog_tag))];
      setCategories(uniqueCategories);
    }
  }, [blogs]);

  // Filter blogs by category
  useEffect(() => {
    if (selectedCategory === 'All') {
      setFilteredBlogs(blogs);
    } else {
      setFilteredBlogs(blogs.filter(blog => blog.blog_tag === selectedCategory));
    }
  }, [blogs, selectedCategory]);

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Blogs', href: '/blogs' },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-23 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="container mx-auto max-w-[1400px] flex flex-col gap-12">
        <main className="flex-1 bg-white rounded-2xl shadow-2xl p-8 md:p-12 lg:p-16 border border-gray-100">
          <Breadcrumbs breadcrumbs={breadcrumbs} />

          <div className="mb-8">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight">Our Blog</h1>
            <p className="mt-4 text-gray-600 text-lg">
              Explore our latest articles, guides, and insights on health and wellness.
            </p>
          </div>

          {/* Category Filter Section */}
          <div className="mb-8 flex flex-wrap gap-2 justify-center">
            {categories.map((category, index) => (
              <button
                key={index} // Use the index as the fallback key (or a unique category ID if available)
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 text-sm font-medium rounded-full transition-colors duration-200
                  ${selectedCategory === category
                    ? 'bg-gray-800 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Blogs Section */}
          <section>
            {isLoading ? (
              <div className="text-center text-gray-500">Loading blogs...</div>
            ) : error ? (
              <div className="text-center text-red-500">{error}</div>
            ) : filteredBlogs.length === 0 ? (
              <div className="text-center text-gray-500">No blogs found.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredBlogs.map((blog) => (
                  <div
                    key={blog.blog_id} // Use blog_id for unique key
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
                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">{blog.blog_tag}</p>
                        <Link href={`/blogs/${blog.blog_slug}`} className="block">
                          <h3 className="text-xl font-bold text-gray-900 leading-tight hover:text-blue-600 transition-colors">{blog.blog_title}</h3>
                        </Link>
                        <p className="mt-4 text-sm text-gray-600 line-clamp-3">
                          {blog.blog_description}
                        </p>
                      </div>
                      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-gray-500 space-y-2 sm:space-y-0">
                        <div className="flex items-center space-x-2">
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                            BY {blog.blog_author}
                          </span>
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                            </svg>
                            {blog.formatted_blog_date}
                          </span>
                        </div>
                        <Link href={`/blogs/${blog.blog_slug}`} className="inline-block px-4 py-2 text-sm font-semibold text-white bg-gray-800 rounded-md hover:bg-gray-700 transition-colors">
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
