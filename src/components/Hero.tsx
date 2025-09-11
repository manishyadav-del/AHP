"use client";

// pages/blog/index.tsx
import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import Link from "next/link";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Helper function to strip HTML
const stripHtml = (html: string) => html.replace(/<[^>]+>/g, "");

interface Blog {
    blog_id: number;
    blog_slug: string;
    blog_feature_image: string;
    blog_title: string;
    blog_tag: string;
    blog_content: string;
    category_name: string;
}

const Hero = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [blogs, setBlogs] = useState<Blog[]>([]);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const res = await fetch("/api/blogs");
                const data = await res.json();
                setBlogs(data);
            } catch (error) {
                console.error("Failed to fetch blogs:", error);
            }
        };

        fetchBlogs();
    }, []);

    const sliderSettings = {
        dots: true,
        infinite: true,
        speed: 600,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        beforeChange: (oldIndex: number, newIndex: number) => setCurrentSlide(newIndex),
    };

    return (
        <div className="h-[calc(100vh-10px)] flex items-center mt-45 pb-30 justify-center px-2 sm:px-4 lg:px-8 font-sans antialiased">
            {/* ✅ HERO SLIDER */}
            <section
                className="w-full max-w-[1400px] py-0 bg-cover bg-center relative"
                style={{
                    backgroundImage: blogs.length > 0 ? `url(${blogs[currentSlide]?.blog_feature_image})` : 'none',
                }}
            >
                <Slider {...sliderSettings}>
                    {blogs.slice(0, 4).map((blog) => (
                        <div key={blog.blog_id} className="px-2 md:px-4 h-screen flex items-center justify-center">
                            <div className="rounded-xl overflow-hidden transition-all duration-300 flex flex-col justify-center items-center">
                                {/* ✅ Content Section */}
                                <div className="p-6 flex flex-col justify-between flex-grow w-full">
                                    <div className="text-sm text-gray-900 mb-2">
                                        by {blog.category_name}
                                    </div>

                                    <Link href={`/blogs/${blog.blog_slug}`} className="block mb-3">
                                        <h3 className="text-2xl font-bold text-gray-900 leading-tight hover:text-[#4ccbc4] transition-colors">
                                            {blog.blog_tag}
                                        </h3>
                                    </Link>

                                    <p className="text-sm text-gray-900 mb-4">
                                        {stripHtml(blog.blog_content).slice(0, 160)}...
                                    </p>

                                    <div className="mt-auto ">
                                        <Link
                                            href={`/blogs/${blog.blog_slug}`}
                                            className="inline-block px-4 py-2 text-sm font-semibold text-white bg-[#4ccbc4] rounded-md hover:bg-gray-700 transition-colors"
                                        >
                                            READ MORE
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </Slider>
            </section>
        </div>
    );
};

export default Hero;
