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

// Placeholder Data for visual consistency until real data loads
const placeholderBlogs: Blog[] = [
    {
        blog_slug: 'sleep-deprivation-modern-life',
        blog_title: 'Sleep Deprivation and Modern Life: Why We\'re Tired but Can\'t Sleep',
        blog_feature_image: 'https://via.placeholder.com/600x400?text=Sleep+Health', // Replace with your default image path
        blog_date: 'OCTOBER 29, 2025',
        blog_category_id: '1',
        category_name: 'SLEEP HEALTH',
    },
    {
        blog_slug: 'gym-to-gut-microbiome',
        blog_title: 'From Gym to Gut: Why Men\'s Fitness Starts with a Healthy Microbiome',
        blog_feature_image: 'https://via.placeholder.com/600x400?text=Mens+Health',
        blog_date: 'OCTOBER 25, 2025',
        blog_category_id: '2',
        category_name: 'MEN\'S HEALTH',
    },
    {
        blog_slug: 'ai-powered-nutrition',
        blog_title: 'AI-Powered Nutrition: Smart Diets for a Smarter Generation',
        blog_feature_image: 'https://via.placeholder.com/600x400?text=Modern+Health',
        blog_date: 'OCTOBER 21, 2025',
        blog_category_id: '3',
        category_name: 'MODERN HEALTH',
    },
    {
        blog_slug: 'plant-based-revolution',
        blog_title: 'Plant-Based Revolution: Why the World is Turning to Sustainable Diets',
        blog_feature_image: 'https://via.placeholder.com/600x400?text=Health+Place',
        blog_date: 'OCTOBER 17, 2025',
        blog_category_id: '4',
        category_name: 'A HEALTH PLACE',
    },
];


const BlogHeroSection = () => {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // 2. Data Fetching
    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                // Adjust URL to fetch the latest 4 blogs for the hero section grid
                // Assuming /api/blogs is the new endpoint equivalent to /api/dashboard/blog/fetchblog
                const res = await fetch('/api/blogs?limit=4'); 
                const data = await res.json();

                if (res.ok && Array.isArray(data.blogs)) {
                    // Assuming your API returns { blogs: [...] } 
                    // You MUST ensure your API joins category data and returns the date correctly.
                    const fetchedBlogs: Blog[] = data.blogs.map((blog: any) => ({
                        blog_slug: blog.blog_slug,
                        blog_title: blog.blog_title,
                        blog_feature_image: blog.blog_feature_image || '/placeholder-image.jpg',
                        // FIX: Ensure category_name is returned by the API
                        category_name: blog.category_name || 'Uncategorized', 
                        // FIX: Ensure date is returned as a readable string (e.g., "MMMM DD, YYYY")
                        blog_date: blog.blog_date || 'N/A', 
                        blog_category_id: blog.blog_category_id,
                    }));
                    setBlogs(fetchedBlogs);
                } else if (res.ok && Array.isArray(data)) {
                     // Handle flat array response if /api/blogs doesn't return nested structure
                    const fetchedBlogs: Blog[] = data.map((blog: any) => ({
                        blog_slug: blog.blog_slug,
                        blog_title: blog.blog_title,
                        blog_feature_image: blog.blog_feature_image || '/placeholder-image.jpg',
                        category_name: blog.category_name || 'Uncategorized', 
                        blog_date: blog.blog_date || 'N/A', 
                        blog_category_id: blog.blog_category_id,
                    }));
                    setBlogs(fetchedBlogs);
                }
                else {
                    toast.error("Failed to fetch recent blogs. Using placeholders.");
                    setBlogs(placeholderBlogs.slice(0, data.total_blogs || 0)); // Show placeholders if total_blogs > 0
                }
            } catch (error) {
                console.error("Failed to fetch blog hero data:", error);
                toast.error("Network error fetching blogs. Using placeholders.");
                setBlogs(placeholderBlogs);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    const heroBlogs = blogs.length > 0 ? blogs.slice(0, 4) : placeholderBlogs.slice(0, 4);

    if (isLoading && blogs.length === 0) {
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
    
    // Check if heroBlogs is less than 4, if so, pad with placeholders to maintain grid structure
    const paddedBlogs = heroBlogs.concat(placeholderBlogs.slice(heroBlogs.length, 4));


    return (
        <section className="max-w-7xl mx-auto py-20">
            <h2 className="text-3xl font-bold mb-8 text-gray-800 dark:text-white">Featured Posts</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {paddedBlogs.map((blog, index) => (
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
                                fill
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
