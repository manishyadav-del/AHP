/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';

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
  category_name?: string;
}

interface Category {
  name: string;
  image: string;
}

function stripHtml(html: string | undefined): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '');
}

const BlogsPage: React.FC = () => {

  const searchParams = useSearchParams();
const searchTitle = searchParams.get('title') || '';


  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [categories, setCategories] = useState<Category[]>([{ name: 'All', image: '' }]);
  const [visibleCount, setVisibleCount] = useState(6);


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

  // Build categories with feature images from first blog matching category (based on blog_tag)
  useEffect(() => {
    if (blogs.length > 0) {
      // Extract unique category names from blogs
      const uniqueCategoryNames = Array.from(
        new Set(blogs.map(blog => blog.category_name))
      );

      // Filter out undefined category names before mapping
      const categoriesWithImages: Category[] = uniqueCategoryNames
        .filter((name): name is string => typeof name === 'string')
        .map(categoryName => {
          const blogWithImage = blogs.find(blog => blog.category_name === categoryName);
          return {
            name: categoryName,
            image: blogWithImage?.blog_feature_image || '',
          };
        });

      // Prepend 'All' category
      setCategories([{ name: 'All', image: '' }, ...categoriesWithImages]);
    }
  }, [blogs]);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 6);
  }

useEffect(() => {
  let updatedBlogs = blogs;

  if (selectedCategory !== 'All') {
    updatedBlogs = updatedBlogs.filter(blog => blog.category_name === selectedCategory);
  }

  if (searchTitle) {
    updatedBlogs = updatedBlogs.filter(blog =>
      blog.blog_title.toLowerCase().includes(searchTitle.toLowerCase())
    );
  }

  setFilteredBlogs(updatedBlogs);
}, [blogs, selectedCategory, searchTitle]);

  // const breadcrumbs = [
  //   { name: 'Home', href: '/' },
  //   { name: 'Blogs', href: '/blogs' },
  // ];

  return (
    <div className="min-h-screen py-24 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="w-full max-w-[1500px] mx-auto flex flex-col gap-12">
        <main className="flex-1 bg-white rounded-2xl p-6 sm:p-8 md:p-12 lg:p-16">

          {/* Category Filter Section */}
          {/* <div className="h-[50vh] mb-8 max-w-6xl mx-auto px-4 flex flex-col justify-center"> */}
          {/* 🔼 Bigger Heading */}
          {/* <div className="justify-center text-center mb-10 font-bold">
              <p className="text-2xl sm:text-3xl text-gray-700">Explore within...</p>
            </div> */}

          {/* 🔼 Bigger Buttons with More Padding */}
          {/* <div className="flex flex-wrap gap-6 justify-center">
              {categories.map((category, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`flex items-center bg-[#edf2f7] text-base text-[#2d3748] rounded-2xl px-5 py-5 shadow-md hover:shadow-lg transition-all duration-200
        ${selectedCategory === category.name ? 'ring-2 ring-[#4ccbc4] bg-white' : ''}`}
                >
                  {category.image ? (
                    <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                      <Image
                        src={category.image}
                        alt={category.name}
                        width={48}
                        height={48}
                        className="object-cover w-full h-full"
                        unoptimized
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-300 mr-4 flex items-center justify-center text-gray-600 text-sm font-semibold">
                      N/A
                    </div>
                  )}
                  <span className="whitespace-normal text-lg font-semibold leading-snug text-left">
                    {category.name}
                  </span>
                </button>
              ))}
            </div> */}
          {/* </div> */}


          {/* Blogs Section */}
          <div className="mb-8 flex flex-col items-center justify-center text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight">Our Blog</h1>
            <p className="mt-4 text-gray-600 text-lg">
              Explore our latest articles, guides, and insights on health and wellness.
            </p>
          </div>
          <section className="mb-8">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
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
              <>
                <div className="grid grid-cols md:grid-cols-3 gap-8">
                  {filteredBlogs.slice(0, visibleCount).map((blog) => (
                    <div
                      key={blog.blog_id}
                      className="bg-[#f7f9fc] rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 flex flex-col"
                    >
                      {/* Image Section */}
                      <Link href={`/blogs/${blog.blog_slug}`} className="block">
                        <div className="overflow-hidden rounded-xl shadow-md">
                          <Image
                            src={blog.blog_feature_image}
                            alt={blog.blog_title}
                            width={800}
                            height={500}
                            className="w-full h-fit object-cover rounded-xl"
                          />
                        </div>

                      </Link>

                      {/* Content Section */}
                      <div className="p-6 flex flex-col justify-between flex-grow">
                        {/* Category name */}
                        <div className="text-sm text-gray-500 mb-2">by {blog.category_name}</div>

                        {/* Tag / Title */}
                        <Link href={`/blogs/${blog.blog_slug}`} className="block mb-3">
                          <h3 className="text-xl font-bold text-gray-900 leading-tight hover:text-[#4ccbc4] transition-colors">
                            {blog.blog_title}
                          </h3>
                        </Link>

                        {/* Blog Content (cleaned from HTML) */}
                        <p className="text-sm text-gray-700 mb-4">
                          {stripHtml(blog.blog_content).slice(0, 160)}...
                        </p>

                        {/* Meta info + Read more */}
                        <div className="mt-auto flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-gray-500 space-y-2 sm:space-y-0">
                          <div className="flex items-center space-x-4">
                            {/* Author icon */}
                            <span className="flex items-center">
                              <svg className="w-4 h-4 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                              </svg>
                              {blog.blog_author}
                            </span>

                            {/* Date icon */}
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

                          {/* Read More Button */}
                          <Link
                            href={`/blogs/${blog.blog_slug}`}
                            className="inline-block px-4 py-2 text-sm font-semibold text-white bg-[#4ccbc4] rounded-md hover:bg-gray-700 transition-colors"
                          >
                            READ MORE
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {visibleCount < filteredBlogs.length && (
                  <div className="flex justify-center mt-8">
                    <Link href="blogs">
                    <button
                      
                      className="px-6 py-2 bg-[#4ccbc4] text-white rounded-full hover:bg-blue-500 transition duration-300"
                    >
                      Load More
                    </button>
                    </Link>
                  </div>
                )}
              </>

            )}
          </section>

          {/* recent post */}

          {selectedCategory === 'All' && (
            <section className="mt-12 max-w-[1400px] mx-auto px-4">
              <h2 className="text-3xl font-bold text-gray-900 mb-1">Recent posts</h2>
              <p className="text-sm font-medium text-gray-900 mb-6">Don&apos;t miss the latest trends</p>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent + Latest posts: left 2 columns */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {blogs.map((blog) => (
                    <div key={blog.blog_id} className="bg-gray-100 rounded p-4 flex flex-col h-full">
                      {/* Blog Content */}
                      <h3 className="font-semibold text-gray-600 mb-4 line-clamp-3 flex-grow">
                        {stripHtml(blog.blog_content)}
                      </h3>

                      {/* Footer: author info, date, and read more */}
                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center space-x-3">
                          <img
                            src={blog.blog_feature_image || "/default-avatar.png"}
                            alt={blog.blog_author}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div className="text-sm text-gray-600 font-medium flex items-center gap-1">
                            <span>{new Date(blog.blog_date).getDate()}</span>
                            <span>
                              {new Date(blog.blog_date).toLocaleString("en-US", {
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          </div>

                        </div>
                        <Link
                          href={`/blogs/${blog.blog_slug}`}
                          className="text-sm text-gray-400 hover:text-[#4ccbc4]">
                          Read more
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Popular Posts Sidebar */}
                <aside className="bg-gray-100 p-6 rounded">
                  <h3 className="text-gray-900 font-semibold text-xl border-b-2 border-[#4ccbc4] pb-2 mb-4">
                    Popular Posts
                  </h3>
                  <ul className="space-y-6">
                    {blogs.slice(0, 4).map((blog) => (
                      <li key={blog.blog_id} className="flex items-start space-x-4">
                        <img
                          src={blog.blog_feature_image}
                          alt={blog.blog_title}
                          className="w-12 h-12 rounded object-cover"
                        />
                        <div>
                          <h4 className="text-gray-700 font-semibold line-clamp-2">{blog.blog_title}</h4>
                          <time className="text-gray-400 text-sm mt-1 block">
                            {new Date(blog.blog_date).toLocaleDateString()}
                          </time>
                        </div>
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            </section>
          )}


        </main>
      </div>
    </div>
  );
};

export default BlogsPage;
