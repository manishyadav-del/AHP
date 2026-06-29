'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import Head from 'next/head';
import ReactPaginate from 'react-paginate';
import { useRouter } from 'next/navigation';
import { toast, ToastContainer } from 'react-toastify';
import DashboardLayout from '@/components/DashboardLayout';
import { getImageUrl } from '@/utils/imageHelper';

// ✅ Blog type definition
interface Blog {
    blog_id: number;
    blog_slug: string;
    blog_title: string;
    blog_feature_image?: string;
    blog_date?: string;
}

// 🗓️ HELPER FUNCTION: Safely parses the DD/MM/YYYY date string
const parseDateString = (dateString: string | undefined): Date | null => {
    if (!dateString) return null;

    // Expects 'DD/MM/YYYY' format from the database DATE_FORMAT
    const parts = dateString.split('/');
    if (parts.length === 3) {
        // JavaScript Date constructor expects YYYY, MM (0-indexed), DD
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed (Jan=0)
        const year = parseInt(parts[2], 10);

        const date = new Date(year, month, day);

        // Basic check to ensure the date is valid
        if (date.getFullYear() === year && date.getMonth() === month && date.getDate() === day) {
            return date;
        }
    }
    return null;
};

export default function BlogTable() {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [totalBlogs, setTotalBlogs] = useState<number>(0);
    const [currentPage, setCurrentPage] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const blogsPerPage = 10;
    const router = useRouter();

    /**
     * 🚀 FETCH BLOGS: Handles API response structure inconsistency.
     * Checks if the response is a flat array or a nested object {blogs: [...]}
     */
    const fetchBlogs = async () => {
        try {
            setIsLoading(true);
            const res = await fetch('/api/dashboard/blog');
            const data = await res.json();

            if (res.ok) {
                let blogsArray: Blog[];

                if (Array.isArray(data)) {
                    // Case 1: API returns a flat array (as originally coded)
                    blogsArray = data;
                } else if (data && Array.isArray(data.blogs)) {
                    // Case 2: API returns a nested object like { blogs: [...] }
                    // This is usually done for pagination, but handles the case if it changed.
                    blogsArray = data.blogs;
                } else {
                    // Fallback to empty array if response is unexpected
                    blogsArray = [];
                }

                setBlogs(blogsArray);
                setTotalBlogs(blogsArray.length); // Total is the length of the fetched array for non-paginated endpoints
            } else {
                setError('Failed to fetch blogs');
                toast.error('Failed to fetch blogs');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Error fetching blogs';
            setError(errorMessage);
            toast.error('Error fetching blogs');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    // Pagination logic
    const paginatedBlogs = blogs.slice(
        currentPage * blogsPerPage,
        (currentPage + 1) * blogsPerPage
    );

    const handlePageChange = ({ selected }: { selected: number }) => {
        setCurrentPage(selected);
    };

    // This logic correctly handles the { blogs: [...], total_blogs: X } structure

    const deleteBlog = async (blog_slug: string) => {
        // ... (delete logic remains the same)
        try {
            const response = await fetch(`/api/dashboard/blog/delete-blogs/${blog_slug}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const errorData = await response.json();
                toast.error(errorData.message || 'Failed to delete the blog');
                return;
            }

            toast.success('Blog deleted successfully');
            setBlogs(blogs.filter(blog => blog.blog_slug !== blog_slug));
            setTotalBlogs(prev => Math.max(0, prev - 1)); // Decrement count
        } catch (error) {
            console.error('Delete error:', error);
            toast.error('Error while deleting the blog');
        }
    };

    /**
     * 💾 FIX DOWNLOAD: Uses the safe parseDateString helper.
     */
    const downloadBlogs = () => {
        const headers = ['Blog Title', 'Slug', 'Date'];
        const rows = blogs.map(blog => {
            const dateObj = parseDateString(blog.blog_date); // Safely parse DD/MM/YYYY
            const dateString = dateObj ? dateObj.toLocaleDateString() : ''; // Get the default locale string for CSV

            return [
                `"${blog.blog_title.replace(/"/g, '""')}"`,
                `"${blog.blog_slug}"`,
                `"${dateString}"`,
            ];
        });

        const csvData = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
        const csvContent = 'data:text/csv;charset=utf-8,' + csvData;
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', 'blogs.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Blogs downloaded successfully!');
    };

    return (
        <DashboardLayout>
            <Head>
                <title>Blog Table</title>
                <meta name="description" content="Paginated blog list" />
            </Head>

            <div className="px-4 sm:px-6 lg:px-8 py-8">
                <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 shadow-md p-4 sm:p-6 space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                            Total Blogs: {totalBlogs}
                        </h2>
                        <div className="flex gap-4">
                            {/* <button
                                onClick={handleViewAllClick}
                                className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors"
                            >
                                View All Blogs
                            </button> */}
                            <button
                                onClick={downloadBlogs}
                                className="bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 transition-colors"
                            >
                                Download Blogs
                            </button>
                        </div>
                    </div>

                    {isLoading ? (
                        <p className="text-gray-600 dark:text-gray-300">Loading...</p>
                    ) : error ? (
                        <p className="text-red-500">Error: {error}</p>
                    ) : (
                        <div>
                            <div className="overflow-x-auto">
                                <table className="w-full table-auto text-sm border-collapse">
                                    <thead>
                                        <tr className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200">
                                            <th className="px-4 py-3 text-left">S.no</th>
                                            <th className="px-4 py-3 text-left">Image</th>
                                            <th className="px-4 py-3 text-left">Blog Title</th>
                                            <th className="px-4 py-3 text-left">Date</th>
                                            <th className="px-4 py-3 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedBlogs.length === 0 ? (
                                            <tr>
                                                    <td colSpan={5} className="text-center py-4 text-gray-500">
                                                        No blogs available
                                                    </td>
                                            </tr>
                                        ) : (
                                            paginatedBlogs.map((data, index) => (
                                                <tr
                                                    key={data.blog_id}
                                                    className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                                >
                                                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                                                        {currentPage * blogsPerPage + index + 1}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img
                                                            src={getImageUrl(data.blog_feature_image)}
                                                            alt="Blog"
                                                            className="object-cover rounded-md shadow-sm"
                                                            style={{ width: "60px", height: "45px" }}
                                                            onError={(e) => {
                                                                e.currentTarget.src = "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=150&q=80";
                                                            }}
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-800 dark:text-white">
                                                        {data.blog_title}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                                                            {/* 💡 FIX: Use the safe parser and fallback */}
                                                            {parseDateString(data.blog_date)?.toLocaleDateString('en-GB', {
                                                                day: '2-digit',
                                                                month: 'long',
                                                                year: 'numeric',
                                                            }) || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3">
                                                        <div className="flex space-x-3 justify-center">
                                                            <Link href={`/blogs/${data.blog_slug}`}>
                                                                <Eye className="w-4 h-4 text-slate-500 hover:text-blue-600 cursor-pointer" />
                                                            </Link>
                                                            <button
                                                                onClick={() => {
                                                                    toast.success(`Editing blog: ${data.blog_title}`);
                                                                    router.push(`/dashboard/edit-blog/${data.blog_slug}`);
                                                                }}
                                                            >
                                                                <Pencil className="w-4 h-4 text-slate-500 hover:text-yellow-500 cursor-pointer" />
                                                            </button>
                                                            <button onClick={() => deleteBlog(data.blog_slug)}>
                                                                <Trash2 className="w-4 h-4 text-slate-500 hover:text-red-600 cursor-pointer" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="pt-4 flex justify-center">
                                <ReactPaginate
                                    pageCount={Math.ceil(totalBlogs / blogsPerPage)}
                                    onPageChange={handlePageChange}
                                    forcePage={currentPage}
                                    containerClassName="flex flex-wrap gap-2"
                                    pageClassName="px-3 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 dark:text-white cursor-pointer"
                                    activeClassName="bg-blue-500 text-white hover:bg-blue-500 dark:hover:bg-blue-500"
                                    previousLabel="Prev"
                                    nextLabel="Next"
                                    breakLabel="..."
                                    previousClassName="px-3 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 dark:text-white cursor-pointer"
                                    nextClassName="px-3 py-2 border border-gray-300 rounded text-sm text-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 dark:text-white cursor-pointer"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <ToastContainer
                position="bottom-right"
                autoClose={3000}
                hideProgressBar
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
        </DashboardLayout>
    );
}
