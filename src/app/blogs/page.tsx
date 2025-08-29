"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Breadcrumbs from '@/component/Breadcrumbs';

// Interface for a blog post
interface BlogPost {
  id: number;
  image: string;
  category: string;
  title: string;
  description: string;
  author: string;
  date: string;
  comments: number;
}

const BlogsPage: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // useEffect to fetch blog data from the backend
  useEffect(() => {
    const fetchBlogs = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Here you would replace this with your actual fetch request
        // const response = await fetch('/api/blogs');
        // const data = await response.json();
        // setBlogs(data);

        // Placeholder for a real API call.
        const mockData: BlogPost[] = [
          {
            id: 1,
            image: "/https://placehold.co/400x250/64748B/FFFFFF?text=Men's+Health",
            category: "MEN'S HEALTH",
            title: "Men's Health Unlocked: A Step-by-Step Guide to Lasting Wellness",
            description: "For generations, the image of a strong man was often a stoic one—toughing it out, ignoring pain, and pushing through...",
            author: "A HEALTH PLACE",
            date: "JUNE 20, 2025",
            comments: 0
          },
          {
            id: 2,
            image: "/https://placehold.co/400x250/64748B/FFFFFF?text=Modern+Health",
            category: "MODERN HEALTH",
            title: "The Future of Wellness: Insights into Modern Health Trends",
            description: "The landscape of health and wellness is undergoing a dramatic transformation, moving from a reactive, one-size-fits-all model to a proactive...",
            author: "A HEALTH PLACE",
            date: "JUNE 18, 2025",
            comments: 0
          },
          {
            id: 3,
            image: "/https-placehold.co/400x250/64748B/FFFFFF?text=Health+%26+Wellness",
            category: "HEALTH & WELLNESS",
            title: "The Holistic You: A Complete Guide to Mind-Body Well-being",
            description: "In a world that often treats our health as a collection of separate parts—a problem with the heart here, a...",
            author: "A HEALTH PLACE",
            date: "JUNE 13, 2025",
            comments: 0
          },
          {
            id: 4,
            image: "/https://placehold.co/400x250/64748B/FFFFFF?text=Women's+Wellness",
            category: "WOMEN'S WELLNESS",
            title: "Empowering Women: Your Guide to a Healthier and Happier Life",
            description: "This blog post focuses on the unique health needs and wellness strategies for women of all ages...",
            author: "A HEALTH PLACE",
            date: "JUNE 10, 2025",
            comments: 0
          },
          {
            id: 5,
            image: "/https://placehold.co/400x250/64748B/FFFFFF?text=Mental+Health",
            category: "MENTAL HEALTH",
            title: "Finding Your Balance: The Importance of Mental Well-being",
            description: "A deep dive into strategies for managing stress, anxiety, and fostering a positive mental outlook...",
            author: "A HEALTH PLACE",
            date: "JUNE 05, 2025",
            comments: 0
          },
        ];

        // Simulate a network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setBlogs(mockData);
      } catch (err) {
        console.error("Failed to fetch blog posts:", err);
        setError("Failed to load blog posts. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'All') {
      setFilteredBlogs(blogs);
    } else {
      setFilteredBlogs(blogs.filter(blog => blog.category === selectedCategory));
    }
  }, [blogs, selectedCategory]);

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Blogs', href: '/blogs' },
  ];

  const categories = ['All', ...new Set(blogs.map(blog => blog.category))];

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
            {categories.map(category => (
              <button
                key={category}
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
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredBlogs.map((blog) => (
                  <div key={blog.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
                    <Link href={`/blogs/${blog.id}`} className="block">
                      <Image
                        src={blog.image}
                        alt={blog.title}
                        width={400}
                        height={250}
                        className="w-full h-48 object-cover rounded-t-xl"
                      />
                    </Link>
                    <div className="p-6 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">{blog.category}</p>
                        <Link href={`/blogs/${blog.id}`} className="block">
                          <h3 className="text-xl font-bold text-gray-900 leading-tight hover:text-blue-600 transition-colors">{blog.title}</h3>
                        </Link>
                        <p className="mt-4 text-sm text-gray-600 line-clamp-3">{blog.description}</p>
                      </div>
                      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-gray-500 space-y-2 sm:space-y-0">
                        <div className="flex items-center space-x-2">
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                            BY {blog.author}
                          </span>
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                            </svg>
                            {blog.date}
                          </span>
                        </div>
                        <Link href={`/blogs/${blog.id}`} className="inline-block px-4 py-2 text-sm font-semibold text-white bg-gray-800 rounded-md hover:bg-gray-700 transition-colors">
                          READ MORE
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="mt-12 text-sm text-gray-500 text-center">
            <p>
              Published By : DO IT FOR ME LLC : 30 N Gould St, #24999, Sheridan, WY 82801
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default BlogsPage;
