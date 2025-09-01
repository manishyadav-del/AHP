'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';

interface Blog {
    blog_id: number;
    blog_title: string;
    blog_content: string;
    blog_description: string;
    blog_feature_image: string;
    blog_slug: string;
    blog_date: string;
    status: 'active' | 'deleted';
    category_name: string;
    comments_count: number;
}

// ✅ Helper function to calculate reading time
function calculateReadingTime(htmlContent: string): number {
    const text = htmlContent.replace(/<[^>]*>/g, ''); // Remove HTML tags
    const wordCount = text.trim().split(/\s+/).length;
    const wordsPerMinute = 225;
    return Math.ceil(wordCount / wordsPerMinute);
}

const BlogPostPage = () => {
    const { slug } = useParams();  // Using useParams to get slug in Next.js 15
    const [blog, setBlog] = useState<Blog | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchBlog = async () => {
            setIsLoading(true);
            setError(null);  // Reset error state on each fetch attempt
            try {
                const response = await fetch(`/api/blogs/${slug}`);


                // Log the response status and URL for debugging
                console.log('API Response:', response.status, response.statusText);

                if (!response.ok) {
                    // If response is not ok, throw an error
                    throw new Error(`Failed to fetch blog post, status: ${response.status}`);
                }

                const data: Blog = await response.json();
                setBlog(data);  // Set the blog data in state
            } catch (error) {
                console.error('Error fetching blog post:', error);
                setError('Failed to fetch blog post');  // Set error message in state
            } finally {
                setIsLoading(false);  // Stop loading spinner
            }
        };

        if (slug) {
            fetchBlog();  // Fetch blog post when slug is available
        }
    }, [slug]);  // Re-fetch when slug changes

    if (isLoading) {
        return <div className="flex items-center justify-center min-h-screen text-gray-600">Loading...</div>;
    }

    if (error) {
        return <div className="flex items-center justify-center min-h-screen text-red-600">{error}</div>;
    }

    if (!blog) {
        return <div className="flex items-center justify-center min-h-screen text-gray-600">Blog post not found.</div>;
    }


    // ✅ Calculate dynamic reading time
    const readingTime = calculateReadingTime(blog.blog_content);
    const breadcrumbs = [
        { name: 'Home', href: '/' },
        { name: 'Blogs', href: '/blogs' },
        { name: blog.blog_title, href: `/blogs/${slug}` },
    ];

    return (
        <div className="bg-gray-50 py-23 px-4 sm:px-6 lg:px-8 font-sans antialiased">
            <div className="container mx-auto max-w-[1400px] bg-white rounded-lg shadow-md p-8 md:p-12">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Main Content Area */}
                    <div className="flex-1">
                        {/* Breadcrumb Trail */}
                        <Breadcrumbs breadcrumbs={breadcrumbs} />

                        {/* Title Section */}
                        <div className="mb-6">
                            <h1 className="text-4xl font-extrabold text-gray-900 leading-tight mb-2">{blog.blog_title}</h1>
                            <div className="flex items-center text-gray-500 text-sm">
                                by
                                <span className="mx-2 mr-2 text-blue-400"> A Health Place</span> -
                                {/* <span className="mx-2">{blog.blog_date}</span> | */}
                                <span className="mx-2">{new Date(blog.blog_date).toLocaleDateString('en-US', {
                                    month: 'long',
                                    day: 'numeric',
                                    year: 'numeric',
                                })}</span>
                                <span className="font-bold">in {blog.blog_slug} </span>
                                <span className="ml-2">
                                    Reading Time: {readingTime} min{readingTime > 1 ? 's' : ''} read
                                </span>
                                {/* <Link href="#" className="ml-2">0 Comments</Link> */}
                            </div>
                        </div>

                        {/* Featured Image */}
                        <div className="mb-6">
                            <Image
                                src={blog.blog_feature_image}
                                alt={blog.blog_title}
                                width={800}
                                height={400}
                                className="w-{80px} h-auto rounded-lg shadow-lg"
                                onError={(e) => {
                                    e.currentTarget.src = 'https://placehold.co/1200x800/E5E7EB/4B5563?text=Image+Not+Found';
                                }}
                            />
                        </div>

                        {/* Blog Content */}
                        <div className="prose max-w-none text-gray-800 leading-relaxed" dangerouslySetInnerHTML={{ __html: blog.blog_content }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlogPostPage;
