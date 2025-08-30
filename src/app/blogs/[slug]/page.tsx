"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs'; // Assuming the Breadcrumbs component is in a 'components' folder
import { usePathname } from 'next/navigation';

interface Blog {
    blog_id: number;
    blog_title: string;
    blog_content: string;
    blog_description: string;
    blog_feature_image: string;
    blog_slug: string;
    formatted_blog_date: string;
    status: 'active' | 'deleted';
    category_name: string;
    comments_count: number;
}

const BlogPostPage = ({ params }: { params: { slug: string } }) => {
    const { slug } = params;
    const pathname = usePathname();
    const [blog, setBlog] = useState<Blog | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchBlog = async () => {
            setIsLoading(true);
            try {
                const response = await fetch(`/api/blogs/${slug}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch blog post');
                }
                const data: Blog = await response.json();
                setBlog(data);
            } catch (error) {
                console.error('Error fetching blog post:', error);
                setBlog(null);
            } finally {
                setIsLoading(false);
            }
        };

        if (slug) {
            fetchBlog();
        }
    }, [slug]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen text-gray-600">
                Loading...
            </div>
        );
    }

    if (!blog) {
        return (
            <div className="flex items-center justify-center min-h-screen text-gray-600">
                Blog post not found.
            </div>
        );
    }

    const breadcrumbs = [
        { name: 'Home', href: '/' },
        { name: 'Blogs', href: '/blogs' },
        { name: blog.blog_title, href: pathname },
    ];

    return (
        <div className="bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans antialiased">
            <div className="container mx-auto max-w-[1400px] bg-white rounded-lg shadow-md p-8 md:p-12">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Main Content Area */}
                    <div className="flex-1">
                        {/* Breadcrumb Trail */}
                        <Breadcrumbs breadcrumbs={breadcrumbs} />

                        {/* Title Section */}
                        <div className="mb-6">
                            <h1 className="text-4xl font-extrabold text-gray-900 leading-tight mb-2">
                                {blog.blog_title}
                            </h1>
                            <div className="flex items-center text-gray-500 text-sm">
                                <span className="mr-2">By A Health Place</span> |
                                <span className="mx-2">{blog.formatted_blog_date}</span> |
                                <span className="ml-2">Reading Time: 9 mins read</span> |
                                <Link href="#" className="ml-2">0 Comments</Link>
                            </div>
                        </div>

                        {/* Featured Image */}
                        <div className="mb-6">
                            <Image
                                src={blog.blog_feature_image}
                                alt={blog.blog_title}
                                width={1200}
                                height={800}
                                className="w-full h-auto rounded-lg shadow-lg"
                                onError={(e) => {
                                    e.currentTarget.src = 'https://placehold.co/1200x800/E5E7EB/4B5563?text=Image+Not+Found';
                                }}
                            />
                        </div>

                        {/* Social Share Buttons */}
                        <div className="flex items-center space-x-4 mb-8">
                            <span className="text-sm font-semibold text-gray-600">Share:</span>
                            <a href="#" className="flex items-center text-gray-700 hover:text-blue-600 transition-colors">
                                <Image src="/facebook-icon.svg" alt="Facebook" width={24} height={24} className="mr-2"/>
                                Facebook
                            </a>
                            <a href="#" className="flex items-center text-gray-700 hover:text-blue-600 transition-colors">
                                <Image src="/twitter-icon.svg" alt="Twitter" width={24} height={24} className="mr-2"/>
                                Twitter
                            </a>
                        </div>
                        
                        {/* Blog Content */}
                        <div className="prose max-w-none text-gray-800 leading-relaxed" dangerouslySetInnerHTML={{ __html: blog.blog_content }}>
                        </div>
                    </div>

                    {/* Right Sidebar for Recommended/Related Posts */}
                    <div className="w-full lg:w-80">
                        {/* Placeholder for ad */}
                        <div className="mb-8">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Smart & Responsive ADVERTISEMENT</h3>
                            <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500">
                                345x345 Placeholder
                            </div>
                        </div>

                        {/* Recommended Section */}
                        <div className="mb-8">
                            <h3 className="text-xl font-bold text-gray-800 mb-4 border-l-4 border-blue-600 pl-4">Recommended</h3>
                            <div className="space-y-4">
                                {/* This is a placeholder for a recommended post, you'll need to fetch and render real data here */}
                                <div className="flex items-center space-x-4">
                                    <div className="w-20 h-20 rounded-lg bg-gray-300 flex-shrink-0"></div>
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-800 hover:text-blue-600"><Link href="#">How Does Artificial Cloning Work</Link></h4>
                                        <p className="text-sm text-gray-500">3 YEARS AGO</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <div className="w-20 h-20 rounded-lg bg-gray-300 flex-shrink-0"></div>
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-800 hover:text-blue-600"><Link href="#">Coping with seasonal Allergies: Tips and Remedies</Link></h4>
                                        <p className="text-sm text-gray-500">3 YEARS AGO</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlogPostPage;
