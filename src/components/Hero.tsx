'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// 1. Data Structure based on your database fields
interface Blog {
    blog_slug: string;
    blog_title: string;
    blog_feature_image: string;
    blog_date: string; // The formatted date (DD/MM/YYYY)
    blog_category_id: string; // Used to fetch category name if needed, but we'll use a placeholder for category_name below.
    category_name: string; // IMPORTANT: Your API /api/blogs must join the category table to return this.
}

interface HeroBlogApiResponse {
    blog_id: number;
    blog_slug: string;
    blog_title: string;
    blog_description: string;
    blog_feature_image: string;
    blog_author: string;
    blog_category_id: number;
    category_name: string;
    blog_date: string;
}


const BlogHeroSection = () => {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // 2. Data Fetching
    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                // Fetch the latest 4 blogs for the hero section
                const res = await fetch('/api/hero-blogs');
                const data = await res.json();

                if (res.ok && data.success && data.blogs && Array.isArray(data.blogs)) {
                    const fetchedBlogs: Blog[] = data.blogs.map((blog: HeroBlogApiResponse) => ({
                        blog_slug: blog.blog_slug,
                        blog_title: blog.blog_title,
                        blog_feature_image: blog.blog_feature_image || '/technology.jpg',
                        category_name: blog.category_name || 'Uncategorized',
                        blog_date: blog.blog_date || 'N/A',
                        blog_category_id: blog.blog_category_id.toString(),
                    }));
                    setBlogs(fetchedBlogs);
                } else {
                    console.error('API response format unexpected:', data);
                    if (data.error) {
                        toast.error(`Failed to fetch blogs: ${data.error}`);
                    } else {
                        toast.error("Failed to fetch recent blogs.");
                    }
                    setBlogs([]);
                }
            } catch (error) {
                console.error("Failed to fetch blog hero data:", error);
                toast.error("Network error fetching blogs.");
                setBlogs([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 animate-pulse">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-96 bg-gray-200 rounded-lg"></div>
                    ))}
                </div>
            </div>
        );
    }

    // Show message if no blogs available
    if (blogs.length === 0) {
        return (
            <section className="max-w-7xl mx-auto py-20">
                <h2 className="text-3xl font-bold mb-8 text-gray-800 dark:text-white">Featured Posts</h2>
                <div className="text-center py-10">
                    <p className="text-gray-600 dark:text-gray-400">No featured posts available at the moment.</p>
                </div>
            </section>
        );
    }


    return (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 mt-20">
            {/* <h2 className="text-3xl font-bold mb-8 text-gray-800 dark:text-white">Featured Posts</h2> */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {blogs.map((blog, index) => (
                    // Use index as key if blog_id is unavailable/placeholder, otherwise use blog.blog_id or blog.blog_slug
                    <Link
                        key={blog.blog_slug || index}
                        href={`/blogs/${blog.blog_slug}`}
                        // Card Styling: Fixed height, rounded, shadow, transition on hover
                        className="group relative block h-96 overflow-hidden rounded-lg shadow-xl transition-shadow duration-300 hover:shadow-2xl"
                    >
                        {/* Image Background */}
                        <div className="relative w-full h-full">
                            <Image
                                src={blog.blog_feature_image}
                                alt={blog.blog_title}
                                width={400}
                                height={300}
                                sizes="(max-width: 768px) 100vw, 25vw"
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                        </div>

                        {/* Dark Overlay for Contrast (covers image) */}
                        <div className="absolute inset-0 bg-black opacity-10"></div>

                        {/* Gradient/Dark Content Area (Bottom) */}
                        <div className="absolute bottom-0 w-full p-4 md:p-6 text-white
                                        bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent">

                            <div className="space-y-3">
                                {/* Category Tag (Blue Background) */}
                                <span className="inline-block bg-blue-500 text-white text-xs font-semibold px-2 py-1 uppercase tracking-wider rounded">
                                    {blog.category_name}
                                </span>

                                {/* Title */}
                                <h3 className="text-xl font-bold leading-snug line-clamp-3">
                                    {blog.blog_title}
                                </h3>

                                {/* Date with Clock Icon */}
                                <p className="text-sm text-gray-300 flex items-center">
                                    <Clock className="w-3 h-3 mr-1.5 opacity-80" />
                                    <span className="uppercase">{blog.blog_date}</span>
                                </p>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
            <ToastContainer position="bottom-right" autoClose={3000} />
        </section>
    );
}

export default BlogHeroSection;
