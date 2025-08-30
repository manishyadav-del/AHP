"use client";

import React, { useState, useEffect } from 'react';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.wmhindia.com';

// Custom hook to simulate useRouter
const useRouter = () => {
  return {
    push: (path) => {
      window.location.href = path;
    },
  };
};

// Custom DashboardLayout component
const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-950 transition-colors duration-500">
      {/* Sidebar - Placeholder */}
      <aside className="w-64 bg-slate-800 dark:bg-slate-900 text-white p-6 shadow-lg hidden md:block">
        <div className="flex flex-col h-full">
          <div className="text-3xl font-bold mb-10 text-center">Admin</div>
          <nav className="flex-grow">
            <ul>
              <li>
                <a href="/dashboard" className="flex items-center p-3 rounded-lg text-gray-300 hover:bg-slate-700 hover:text-white transition-colors duration-200">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-layout-grid mr-3 w-5 h-5"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
                  Dashboard
                </a>
              </li>
              <li className="mt-2">
                <a href="/dashboard/blog-table" className="flex items-center p-3 rounded-lg text-gray-300 hover:bg-slate-700 hover:text-white transition-colors duration-200">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-book-text mr-3 w-5 h-5"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 8h6"/><path d="M8 12h8"/></svg>
                  Blogs
                </a>
              </li>
              {/* Add more sidebar links as needed */}
            </ul>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 overflow-auto">
        {children}
      </main>
    </div>
  );
};

const DashboardHome = () => {
  const [blogs, setBlogs] = useState([]);
  const [totalBlogs, setTotalBlogs] = useState(0);
  const [totalMagazines, setTotalMagazines] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const router = useRouter();

  const handleConfirmDelete = (blogId) => {
    setBlogToDelete(blogId);
    setShowModal(true);
  };

  const performDelete = async () => {
    if (!blogToDelete) return;

    try {
      const response = await fetch(`${baseUrl}/api/dashboard/deleteblog/${blogToDelete}`, {
        method: 'PUT',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete the blog.');
      }

      console.log('Delete blog response:', result);
      setBlogs(blogs.filter((blog) => blog.blog_id !== blogToDelete));
    } catch (err) {
      console.error('Error deleting blog:', err);
      setError(err.message || 'Failed to delete the blog.');
    } finally {
      setBlogToDelete(null);
      setShowModal(false);
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${baseUrl}/api/dashboard/blog/recent`, {
          method: 'GET',
          credentials: 'include',
        });

        if (res.ok) {
          const data = await res.json();
          setBlogs(data.blogs || []);
          setTotalBlogs(data.total_blogs || 0);
          setTotalMagazines(data.total_magazines || 0);
        } else {
          console.error('Failed to fetch data. Status code:', res.status);
          setError('Failed to fetch dashboard data. Please try again later.');
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Error fetching data. Please check your network connection.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  return (
    <DashboardLayout>
      <div className="p-6 sm:p-8 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-500">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-8">Dashboard Overview</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
          {[{
            label: 'Total Blogs',
            count: totalBlogs,
            icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-book-text w-8 h-8 text-indigo-400"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 8h6"/><path d="M8 12h8"/></svg>,
            bgColor: 'from-blue-500 to-indigo-500'
          }, {
            label: 'Total Magazines',
            count: totalMagazines,
            icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-newspaper w-8 h-8 text-rose-400"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h4"/><path d="M10 12.5V16h6V4h-6v8.5Z"/><path d="M10 16h6"/><path d="M16 12.5h-6"/></svg>,
            bgColor: 'from-rose-500 to-pink-500'
          }].map((item, index) => (
            <div
              key={index}
              className={`relative bg-gradient-to-br ${item.bgColor} text-white shadow-xl rounded-3xl p-6 sm:p-8 flex items-center justify-between transform transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] overflow-hidden`}
            >
              <div className="absolute inset-0 opacity-10 blur-xl scale-150 rounded-full bg-white animate-pulse-slow"></div>
              <div className="z-10 flex flex-col">
                <div className="text-xl font-medium text-white mb-1">{item.label}</div>
                <div className="text-5xl sm:text-6xl font-extrabold">{item.count}</div>
              </div>
              <div className="z-10 p-3 bg-white/20 rounded-full">
                {item.icon}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-3xl p-6 transition-colors duration-500">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Latest Blogs</h2>
            <a href="https://www.wmhindia.com/dashboard/blog-table" className="text-sm font-medium text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200 transition-colors duration-300">
              View All Blogs &rarr;
            </a>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-loader-2 w-8 h-8 text-indigo-500 animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-500 font-medium">
              {error}
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              No recent blogs available.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left text-gray-600 dark:text-gray-400">
                <thead>
                  <tr className="uppercase text-xs text-gray-400 dark:text-gray-500 border-b border-gray-200 dark:border-gray-700">
                    <th className="py-4 px-2 font-semibold">S.no</th>
                    <th className="py-4 px-2 font-semibold">Image</th>
                    <th className="py-4 px-2 font-semibold hidden md:table-cell">Title</th>
                    <th className="py-4 px-2 font-semibold hidden md:table-cell">Date</th>
                    <th className="py-4 px-2 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogs.map((blog, index) => (
                    <tr
                      key={blog.blog_id}
                      className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <td className="py-4 px-2 font-medium">{index + 1}</td>
                      <td className="py-4 px-2">
                        <img
                          src={blog.blog_feature_image}
                          alt="Blog"
                          className="w-16 h-10 object-cover rounded-md shadow"
                        />
                      </td>
                      <td className="py-4 px-2 font-medium text-gray-800 dark:text-gray-200">{blog.blog_title}</td>
                      <td className="py-4 px-2 hidden md:table-cell">
                        <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold dark:bg-indigo-900 dark:text-indigo-200">
                          {blog.formatted_blog_date}
                        </span>
                      </td>
                      <td className="py-4 px-2">
                        <div className="flex space-x-3 items-center">
                          <a href={`${baseUrl}/blog/${blog.blog_slug}`} className="text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-eye w-5 h-5"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                          </a>
                          <button onClick={() => router.push(`/dashboard/update-blog/${blog.blog_id}`)} className="text-gray-500 hover:text-yellow-500 dark:text-gray-400 dark:hover:text-yellow-400 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-pencil w-5 h-5"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                          </button>
                          <button onClick={() => handleConfirmDelete(blog.blog_id)} className="text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2 w-5 h-5"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-sm text-center">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Confirm Deletion</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Are you sure you want to delete this blog? This action cannot be undone.</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-6 py-2 rounded-lg text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              >
                Cancel
              </button>
              <button
                onClick={performDelete}
                className="px-6 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tailwind CSS animations */}
      <style>{`
        @keyframes pulse-slow {
          0%, 100% {
            transform: scale(1.5) translate(0, 0);
            opacity: 0.1;
          }
          50% {
            transform: scale(1.6) translate(0, 0);
            opacity: 0.3;
          }
        }
        .animate-pulse-slow {
          animation: pulse-slow 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </DashboardLayout>
  );
};

export default DashboardHome;
