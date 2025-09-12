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
        <div className="h-[calc(100vh-10px)] flex items-center mt-40 pb-22 justify-center px-2 sm:px-4 lg:px-8 font-sans antialiased">
            {/* ✅ HERO SLIDER */}
            <section
                className="w-screen h-screen py-0 bg-cover bg-center relative"
                style={{
                    backgroundImage: blogs.length > 0 ? `url(${blogs[currentSlide]?.blog_feature_image})` : 'none',
                }}
            >
                <Slider {...sliderSettings}>
                    {blogs.slice(0, 4).map((blog) => (
                        <div key={blog.blog_id} className="h-[100vh] flex items-center justify-center py-56 bg-black/50">
                            <div className="rounded-xl overflow-hidden transition-all duration-300 flex flex-col justify-center items-center">
                                <div className="p-6 text-center max-w-6xl w-full flex flex-col items-center justify-center">
                                    <div className="text-2xl text-white/80 mb-2">
                                        by {blog.category_name}
                                    </div>

                                    <Link href={`/blogs/${blog.blog_slug}`} className="block mb-3">
                                        <h3 className="text-4xl font-bold text-white/80 leading-tight hover:text-[#4ccbc4] transition-colors">
                                            {blog.blog_tag}
                                        </h3>
                                    </Link>

                                    <p className="text-2xl text-white/80 mb-4">
                                        {stripHtml(blog.blog_content).slice(0, 160)}...
                                    </p>

                                    <Link
                                        href={`/blogs/${blog.blog_slug}`}
                                        className="inline-block px-4 py-2 text-xl font-semibold text-white bg-[#4ccbc4] rounded-md hover:bg-gray-700 transition-colors"
                                    >
                                        READ MORE
                                    </Link>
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
