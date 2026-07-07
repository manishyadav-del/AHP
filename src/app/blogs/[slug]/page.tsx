/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';

interface Blog {
    blog_id: string | number;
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

interface Comment {
    id: string;
    authorName: string;
    content: string;
    createdAt: string;
}

// ✅ Helper function to calculate reading time
function calculateReadingTime(htmlContent: string): number {
    const text = htmlContent.replace(/<[^>]*>/g, '');
    const wordCount = text.trim().split(/\s+/).length;
    const wordsPerMinute = 225;
    return Math.ceil(wordCount / wordsPerMinute);
}

const BlogPostPage = () => {
    const { slug } = useParams();
    const [blog, setBlog] = useState<Blog | null>(null);
    const [recommendedBlogs, setRecommendedBlogs] = useState<Blog[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Comments state
    const [comments, setComments] = useState<Comment[]>([]);
    const [commentsLoading, setCommentsLoading] = useState(true);
    const [commentName, setCommentName] = useState('');
    const [commentEmail, setCommentEmail] = useState('');
    const [commentContent, setCommentContent] = useState('');
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);
    const [commentMsg, setCommentMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Fetch comments
    useEffect(() => {
        const fetchComments = async () => {
            if (!blog?.blog_id) return;
            try {
                setCommentsLoading(true);
                const res = await fetch(`/api/crm/comments?status=approved`, {
                    headers: { "x-site-id": process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace" }
                });
                const data = await res.json();
                if (data.success && Array.isArray(data.data?.comments)) {
                    const filtered = data.data.comments.filter((c: any) => String(c.postId) === String(blog.blog_id));
                    setComments(filtered);
                }
            } catch (err) {
                console.error("Failed to load comments:", err);
            } finally {
                setCommentsLoading(false);
            }
        };
        fetchComments();
    }, [blog?.blog_id]);

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentName.trim() || !commentEmail.trim() || !commentContent.trim() || !blog?.blog_id) return;
        setIsSubmittingComment(true);
        setCommentMsg(null);
        try {
            const res = await fetch(`/api/crm/comments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-site-id': process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace"
                },
                body: JSON.stringify({
                    postId: String(blog.blog_id),
                    authorName: commentName.trim(),
                    authorEmail: commentEmail.trim(),
                    content: commentContent.trim()
                })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setCommentMsg({ type: 'success', text: 'Thank you! Your comment has been submitted and is pending moderator approval.' });
                setCommentName('');
                setCommentEmail('');
                setCommentContent('');
            } else {
                throw new Error(data.error || 'Failed to submit comment.');
            }
        } catch (err: any) {
            setCommentMsg({ type: 'error', text: err.message || 'Something went wrong. Please try again.' });
        } finally {
            setIsSubmittingComment(false);
        }
    };
    // Fetch main blog — go directly to local API for speed
    useEffect(() => {
        if (!slug) return;
        const controller = new AbortController();
        const fetchBlog = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const slugStr = Array.isArray(slug) ? slug[0] : slug;
                const res = await fetch(`/api/blogs/${encodeURIComponent(slugStr)}`, {
                    signal: controller.signal,
                    cache: 'no-store',
                });
                if (!res.ok) {
                    setError('Blog post not found.');
                    return;
                }
                const localBlog = await res.json();
                if (localBlog?.error) {
                    setError('Blog post not found.');
                    return;
                }
                const blogData: Blog = {
                    blog_id: localBlog.blog_id,
                    blog_title: localBlog.blog_title,
                    blog_content: localBlog.blog_content,
                    blog_description: localBlog.blog_description,
                    blog_feature_image: localBlog.blog_feature_image,
                    blog_slug: localBlog.blog_slug,
                    blog_date: localBlog.blog_date,
                    status: 'active',
                    category_name: localBlog.category_name,
                    comments_count: 0
                };
                setBlog(blogData);
            } catch (err: any) {
                if (err.name !== 'AbortError') {
                    setError('Failed to fetch blog post');
                }
            } finally {
                setIsLoading(false);
            }
        };
        fetchBlog();
        return () => controller.abort();
    }, [slug]);

    // Fetch recommended blogs — use local API directly
    useEffect(() => {
        if (!blog) return;
        const fetchRecommended = async () => {
            try {
                const res = await fetch('/api/blogs');
                if (!res.ok) return;
                const allBlogs: Blog[] = await res.json();
                const uniqueCategories = Array.from(new Set(allBlogs.map(b => b.category_name))).filter(Boolean) as string[];
                setCategories(uniqueCategories);
                const filtered = allBlogs
                    .filter(item => item.blog_slug !== slug && item.category_name === blog.category_name)
                    .slice(0, 4);
                setRecommendedBlogs(filtered.length > 0 ? filtered : allBlogs.filter(item => item.blog_slug !== slug).slice(0, 3));
            } catch (e) {
                console.warn('Failed to fetch recommended blogs');
            }
        };
        fetchRecommended();
    }, [blog, slug]);

    if (isLoading) {
        return (
            <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-3/4 mb-4" />
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-8" />
                <div className="h-64 bg-gray-200 rounded mb-8" />
                <div className="space-y-3">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-4 bg-gray-200 rounded" />)}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <p className="text-red-500 font-semibold text-lg">{error}</p>
                <a href="/blogs" className="text-teal-600 underline text-sm">← Back to all blogs</a>
            </div>
        );
    }

    if (!blog) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <p className="text-gray-500">Blog post not found.</p>
                <a href="/blogs" className="text-teal-600 underline text-sm">← Back to all blogs</a>
            </div>
        );
    }

    const readingTime = calculateReadingTime(blog.blog_content);

    const breadcrumbs = [
        { name: 'Home', href: '/' },
        { name: 'Blogs', href: '/blogs' },
        { name: blog.blog_title, href: `/blogs/${slug}` },
    ];

    return (
        <div className="py-23 px-4 sm:px-6 lg:px-8 font-sans antialiased">
            <div className="container mx-auto max-w-[1400px] bg-white p-8 md:p-12">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Main Blog Content (2/3) */}
                    <div className="w-full lg:w-2/3">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />

                        <div className="mb-6">
                            <h1 className="text-4xl font-extrabold text-gray-900 leading-tight mb-2">{blog.blog_title}</h1>
                            <div className="flex flex-wrap items-center text-gray-500 text-sm">
                                by <span className="mx-2 text-[#4ccbc4]"><a href="https://ahealthplace.com/author/ahealthplace">{blog.category_name}</a></span> -
                                <span className="mx-2">
                                    {new Date(blog.blog_date).toLocaleDateString('en-US', {
                                        month: 'long',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </span>
                                <span className="font-bold">in {blog.category_name}</span>
                                <span className="ml-2">
                                    Reading Time: {readingTime} min{readingTime > 1 ? 's' : ''} read
                                </span>
                            </div>
                        </div>

                        <div className="mb-6">
                            <img
                                src={blog.blog_feature_image || 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80'}
                                alt={blog.blog_title}
                                className="w-full h-auto rounded-lg shadow-lg object-cover max-h-[500px]"
                                onError={(e) => {
                                    e.currentTarget.src =
                                        'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80';
                                }}
                            />
                        </div>

                        <div
                            className="prose max-w-none text-gray-800 leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: blog.blog_content }}
                        />

                        {/* 💬 Comments Section */}
                        <div className="mt-12 border-t pt-8 space-y-8 font-sans">
                            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                💬 Comments ({comments.length})
                            </h2>

                            {/* Comment List */}
                            <div className="space-y-4">
                                {commentsLoading ? (
                                    <div className="space-y-3">
                                        {[1, 2].map((n) => (
                                            <div key={n} className="h-20 bg-gray-50 rounded-xl animate-pulse" />
                                        ))}
                                    </div>
                                ) : comments.length === 0 ? (
                                    <p className="text-gray-400 text-sm italic">No approved comments yet. Be the first to start the conversation!</p>
                                ) : (
                                    <div className="space-y-4">
                                        {comments.map((comment) => (
                                            <div key={comment.id} className="p-5 bg-slate-50/50 border border-slate-100 rounded-2xl flex flex-col gap-1.5 hover:border-slate-200 transition">
                                                <div className="flex justify-between items-center text-xs">
                                                    <span className="font-bold text-slate-800">{comment.authorName}</span>
                                                    <span className="text-slate-400 font-medium">
                                                        {new Date(comment.createdAt).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric'
                                                        })}
                                                    </span>
                                                </div>
                                                <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{comment.content}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Comment Submission Form */}
                            <div className="bg-slate-50/40 border border-slate-100 p-6 sm:p-8 rounded-2xl shadow-sm space-y-4">
                                <h3 className="text-lg font-bold text-slate-800">Leave a Reply</h3>
                                <p className="text-xs text-slate-400">Your email address will not be published. Required fields are marked *</p>

                                <form onSubmit={handleCommentSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-slate-600">Name *</label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="John Doe"
                                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4ccbc4] transition bg-white"
                                                value={commentName}
                                                onChange={(e) => setCommentName(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-slate-600">Email *</label>
                                            <input
                                                type="email"
                                                required
                                                placeholder="john@example.com"
                                                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4ccbc4] transition bg-white"
                                                value={commentEmail}
                                                onChange={(e) => setCommentEmail(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-slate-600">Comment *</label>
                                        <textarea
                                            rows={5}
                                            required
                                            placeholder="Write your thoughts here..."
                                            className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4ccbc4] transition bg-white"
                                            value={commentContent}
                                            onChange={(e) => setCommentContent(e.target.value)}
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmittingComment}
                                        className="py-3 px-6 bg-gradient-to-r from-[#4ccbc4] to-[#2fa39a] text-white text-sm font-semibold rounded-xl hover:from-teal-500 hover:to-teal-600 transition shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
                                    >
                                        {isSubmittingComment ? 'Posting...' : 'Post Comment'}
                                    </button>
                                </form>

                                {commentMsg && (
                                    <div className={`p-4 rounded-xl text-xs leading-relaxed border ${
                                        commentMsg.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-red-50 border-red-100 text-red-800'
                                    }`}>
                                        {commentMsg.type === 'success' ? '✅' : '⚠️'} {commentMsg.text}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar: Recommended (1/3) */}
                    <aside className="w-full lg:w-1/3 space-y-6">
                                
                        {/* 👉 Ad Section */}
                        <div className="bg-white rounded-lg shadow-sm p-4 mb-2">
                            <h2 className="text-sm font-semibold text-gray-700 mb-3">Advertisement</h2>
                            {/* Replace the below div with a real ad/image/script */}
                            <div className="w-full h-40 bg-gray-200 rounded flex items-center justify-center text-gray-500 text-sm">
                                Your Ad Here
                            </div>
                        </div>
                        {/* Categories List */}
                        <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-100">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Categories</h2>
                            <div className="flex flex-col gap-2">
                                {categories.length === 0 ? (
                                    <span className="text-gray-500 text-sm">No categories found</span>
                                ) : (
                                    categories.map((cat, idx) => (
                                        <Link 
                                            key={idx} 
                                            href={`/blogs?category=${encodeURIComponent(cat)}`}
                                            className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-gray-50 text-sm text-gray-700 hover:text-indigo-600 transition-colors font-medium"
                                        >
                                            <span>{cat}</span>
                                            <span className="text-xs bg-gray-100 text-gray-500 py-0.5 px-2 rounded-full font-bold">
                                                {recommendedBlogs.filter(b => b.category_name === cat).length + (blog.category_name === cat ? 1 : 0) || 1}
                                            </span>
                                        </Link>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="p-4 rounded-lg mt-8">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Recommended</h2>
                            <ul className="space-y-4">
                                {recommendedBlogs.length === 0 ? (
                                    <li className="text-gray-500 text-sm">No recommended blogs found.</li>
                                ) : (
                                    recommendedBlogs.slice(0, 3).map((post) => (
                                        <li key={post.blog_id}>
                                            <Link href={`/blogs/${post.blog_slug}`} className="flex items-start space-x-4 group">
                                                <div className="flex-shrink-0">
                                                    <img
                                                        src={post.blog_feature_image || 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=150&q=80'}
                                                        alt={post.blog_title}
                                                        className="rounded-md object-cover w-[60px] h-[60px] transition-transform group-hover:scale-105"
                                                        onError={(e) => {
                                                            e.currentTarget.src =
                                                                'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=150&q=80';
                                                        }}
                                                    />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-semibold text-gray-900 group-hover:text-[#4ccbc4] transition-colors">
                                                        {post.blog_title}
                                                    </h3>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {new Date(post.blog_date).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                        })}
                                                    </p>
                                                </div>
                                            </Link>
                                        </li>
                                    ))
                                )}
                            </ul>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default BlogPostPage;
