'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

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
  status: string;
  category_name: string;
}

const stripHtml = (html: string): string =>
  html ? html.replace(/<[^>]*>/g, '') : '';

const CategoryPage = () => {
  const params = useParams();
  const categorySlug = decodeURIComponent((params?.slug as string) || '');
  const [visibleBlogsCount, setVisibleBlogsCount] = useState(1);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch('/api/blogs');
        const data = await res.json();
        setBlogs(data);
      } catch (error) {
        console.error('Error fetching blogs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  useEffect(() => {
    if (blogs.length && categorySlug) {
      const matchedBlogs = blogs.filter(
        (blog) =>
          blog.category_name?.toLowerCase().replace(/\s+/g, '-') ===
          categorySlug.toLowerCase()
      );
      setFilteredBlogs(matchedBlogs);
    }
  }, [blogs, categorySlug]);

  if (loading) {
    return <p className="p-6 text-lg">Loading blogs...</p>;
  }

  if (filteredBlogs.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-semibold mb-4 text-gray-800">
          No blogs found in category: {categorySlug.replace(/-/g, ' ')}
        </h1>
      </div>
    );
  }

  const featuredBlog = filteredBlogs[0];

  return (
    <div className="p-6 py-30 max-w-5xl mx-auto">
      <h1 className="text-4xl font-medium mb-10 capitalize text-center text-gray-900">
        {categorySlug.replace(/-/g, ' ')}
      </h1>

      {/* 🔥 Top Featured Blog */}
      {featuredBlog && (
        <Link href={`/blogs/${featuredBlog.blog_slug}`}>
          <div className="relative w-full h-[350px] md:h-[450px] rounded-lg overflow-hidden mb-10">
            {/* ✅ Background Image */}
            <div className="absolute inset-0 z-0">
              <Image
                src={featuredBlog.blog_feature_image}
                alt={featuredBlog.blog_title}
                fill
                className="object-cover object-top"
              />
            </div>

            {/* ✅ Overlay Content */}
            <div className="absolute inset-0 z-10 bg-opacity-50 flex items-end p-6">

              <div className="bg-white bg-opacity-90 p-4 md:p-6 rounded shadow max-w-xl">
                <div className='max-w-xl absolute top-60 md:top-78 lg:top-78'>
                  <p className="bg-[#00B7E0] text-xs font-bold uppercase text-white mb-0 inline-block px-2 py-1 rounded">
                    {featuredBlog.category_name}
                  </p>
                </div>
                <h2 className="text-sm md:text-2xl font-bold text-gray-900 mt-2 mb-2">
                  {featuredBlog.blog_title}
                </h2>
                <div className="text-xs font-normal md:font-semibold uppercase tracking-wide flex items-center flex-wrap gap-1">
                  BY<span className="text-[#4ccbc4]">
                    {featuredBlog.blog_author.toUpperCase()}
                  </span>
                  <span className="text-gray-500">&bull;</span>
                  <span className="text-gray-600">
                    {new Date(featuredBlog.blog_date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Link>

      )}

      {/* 🗂️ Rest of Blogs */}
      <div className="space-y-10">
        {filteredBlogs.slice(1, visibleBlogsCount + 1).map((blog) => (
          <div key={blog.blog_id} >
            <div className="gap-4 pb-6 border-b">


              {/* Title */}
              <div>
                <h2 className="text-xl font-bold text-gray-800 mb-1">
                  {blog.blog_title}
                </h2>
                <div className="text-xs font-semibold uppercase tracking-wide mb-2 flex items-center flex-wrap gap-1">
                  BY<span className="text-[#4dd1ca]">{blog.blog_author.toUpperCase()}</span>
                  <span className="text-gray-600">
                    {new Date(blog.blog_date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              {/* Blog Card Layout */}
              <div className="flex flex-col md:flex-row w-full gap-6 pb-6">
                {/* Image Section */}
                <div className="md:w-1/3 w-full relative">
                  <Image
                    src={blog.blog_feature_image}
                    alt={blog.blog_title}
                    fill
                    className="rounded-lg object-cover object-top"
                    loading="lazy"
                  />
                </div>

                {/* Content Section */}
                <div className="md:w-2/3 w-full flex flex-col">
                  <div>
                    <p className="text-gray-700 text-sm mb-4 leading-relaxed">
                      {stripHtml(blog.blog_content).slice(0, 250)}...
                    </p>
                  </div>
                  <a
                    href={`/blogs/${blog.blog_slug}`}
                    className="inline-block w-max text-sm font-medium text-gray-500 border border-gray-500 px-4 py-2 rounded hover:bg-[#4ccbc4] hover:text-white transition"
                  >
                    Read More
                  </a>
                </div>
              </div>

            </div>
            {visibleBlogsCount + 1 < filteredBlogs.length && (
              <div className="text-center mt-8">
                <button
                  onClick={() => setVisibleBlogsCount((prev) => prev + 6)}
                  className="px-6 py-2 bg-[#4ccbc4] text-white rounded hover:bg-[#3bb3ad] transition"
                >
                  Load More
                </button>
              </div>
            )}
          </div>


        ))}
      </div>
    </div>
  );
};

export default CategoryPage;
