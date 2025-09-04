'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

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

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-4xl font-bold mb-10 capitalize text-center">
        {categorySlug.replace(/-/g, ' ')}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredBlogs.map((blog) => (
          <div
            key={blog.blog_id}
            className="border p-6 rounded shadow bg-white flex flex-col justify-between"
          >
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                {blog.blog_title}
              </h2>
              <p className="text-gray-500 text-sm mb-4">
                By {blog.blog_author} •{' '}
                {new Date(blog.blog_date).toLocaleDateString()}
              </p>
              <p className="text-gray-700 mb-4">
                {stripHtml(blog.blog_content).slice(0, 160)}...
              </p>
            </div>

            <a
              href={`/blogs/${blog.blog_slug}`}
              className="text-blue-600 hover:underline mt-4 font-medium text-sm"
            >
              Read More →
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryPage;
