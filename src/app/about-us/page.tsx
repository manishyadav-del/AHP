"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";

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

const AboutUsPage: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch blogs from API
  useEffect(() => {
    const fetchBlogs = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/blogs");
        if (!response.ok) {
          throw new Error("Failed to fetch blog posts.");
        }
        const data: BlogPost[] = await response.json();

        const formattedData = data.map((blog) => ({
          ...blog,
          formatted_blog_date: new Date(blog.blog_date).toLocaleDateString(
            "en-US",
            {
              month: "long",
              day: "numeric",
              year: "numeric",
            }
          ),
        }));

        setBlogs(formattedData);
      } catch (err) {
        console.error("Failed to fetch blog posts:", err);
        setError("Failed to load blog posts. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/about-us" },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-21 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="container mx-auto max-w-[1400px] flex flex-col gap-12">
        <main className="flex-1 bg-white rounded-2xl shadow-2xl p-8 md:p-12 lg:p-16 border border-gray-100">
          <Breadcrumbs breadcrumbs={breadcrumbs} />

          <div className="mb-1">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight">
              About Us
            </h1>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center gap-5">
            <div className="md:w-1/2">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                About AHealthPlace
              </h2>
              <p className="text-gray-600 leading-relaxed text-base sm:text-md">
                Welcome to AHealthPlace, your go-to destination for health and
                wellness information that empowers and inspires. At
                AHealthPlace, we believe in the transformative power of
                knowledge and the importance of fostering a community dedicated
                to a healthier and happier lifestyle.
              </p>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <Image
                src="/featured-blog-The-Power-of-Telehealth-Revolutionizing-Access-to-Healthcare.jpg"
                alt="Image of a healthcare professional on a video call"
                width={600}
                height={400}
                className="rounded-lg shadow-lg object-cover w-full h-full object-top"
              />
            </div>
          </div>

          {/* Blogs Section */}
          <section className="mt-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
              Our Latest Blogs
            </h2>

            {isLoading ? (
              <div className="text-center text-gray-500">Loading blogs...</div>
            ) : error ? (
              <div className="text-center text-red-500">{error}</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {blogs.slice(0,3).map((blog) => (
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
                        className="w-full h-full object-cover object-top"
                      />
                    </Link>
                    <div className="p-5 flex flex-col justify-between">
                      <div>
                        <Link
                          href={`/blogs/${blog.blog_slug}`}
                          className="block"
                        >
                          <h3 className="text-xl font-bold text-gray-900 leading-tight hover:text-[#4ccbc4] transition-colors">
                            {blog.blog_title}
                          </h3>
                        </Link>
                        <p className="mt-3 text-sm text-gray-600 line-clamp-3">
                          {blog.blog_description}
                        </p>
                      </div>
                      <div className="mt-5 flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center">
                            👤 {blog.blog_author}
                          </span>
                          <span className="flex items-center">
                            📅 {blog.formatted_blog_date}
                          </span>
                        </div>
                        <Link
                          href={`/blogs/${blog.blog_slug}`}
                          className="inline-block px-3 py-2 text-sm font-semibold text-white bg-[#4ccbc4] rounded-md hover:bg-gray-700 transition-colors"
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

export default AboutUsPage;
