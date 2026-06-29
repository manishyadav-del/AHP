"use client";

import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { getImageUrl } from "@/utils/imageHelper";
import "react-toastify/dist/ReactToastify.css";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";

import DashboardLayout from "@/components/DashboardLayout";
import { setAuth, logout } from "@/redux/actions/action";

interface Blog {
  blog_id: number;
  blog_slug: string;
  blog_title: string;
  blog_feature_image: string;
  formatted_blog_date?: string;
  blog_timestamp?: string;
  blog_date?: string;
  createdAt?: string;
}

interface RootState {
  auth: {
    isAuthenticated: boolean;
    email?: string;
  };
}

const DashboardHome: React.FC = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated
  );

  const [hydrated, setHydrated] = useState(false);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);
  const [totalMagazines, setTotalMagazines] = useState(0);
  const [authChecked, setAuthChecked] = useState(false);

  const blogsPerPage = 10;

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const verifyAuth = async () => {
      try {
        const res = await fetch("/api/dashboard/admin/status-admin", {
          credentials: "include",
        });
        const data = await res.json();

        if (res.ok && data.isAuthenticated) {
          dispatch(
            setAuth(
              true,
              data.user?.id?.toString() ?? "",
              data.user?.name ?? "",
              "",
              "",
              "",
              data.user?.email ?? "",
              ""
            )
          );
        } else {
          dispatch(logout());
          router.push("/dashboard/login");
        }
      } catch (err) {
        console.error("Auth verification failed:", err);
        dispatch(logout());
        router.push("/dashboard/login");
      } finally {
        setAuthChecked(true);
      }
    };

    verifyAuth();
  }, [hydrated, dispatch, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCounts();
      fetchBlogs(currentPage);
    }
  }, [currentPage, isAuthenticated]);

  const fetchCounts = async () => {
    try {
      const response = await fetch("/api/dashboard/count", {
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok) {
        setTotalBlogs(data.total_blogs);
        setTotalMagazines(data.total_magazines);
      } else {
        setError("Failed to fetch counts");
      }
    } catch (err) {
      console.error("Error fetching counts:", err);
      setError("Error fetching counts");
    }
  };

  const fetchBlogs = async (page = 1, limit = blogsPerPage) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/dashboard/blog?page=${page}&limit=${limit}`,
        { credentials: "include" }
      );
      const data = await response.json();

      let blogsArr: Blog[] = [];
      let total = 0;

      if (Array.isArray(data)) {
        blogsArr = data;
        total = data.length;
      } else if (Array.isArray(data.blogs)) {
        blogsArr = data.blogs;
        total = data.total_blogs ?? data.blogs.length;
      } else if (Array.isArray(data.data)) {
        blogsArr = data.data;
        total = data.total_blogs ?? data.data.length;
      } else if (typeof data === "object" && data !== null) {
        blogsArr = [data];
        total = 1;
      }

      setBlogs(blogsArr);
      setTotalBlogs(total);
    } catch (err) {
      console.error("Error fetching blogs:", err);
      setError("Error fetching blogs");
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (page > 0 && page <= Math.ceil(totalBlogs / blogsPerPage)) {
      setCurrentPage(page);
    }
  };

  const deleteBlog = async (slug: string) => {
    try {
      const response = await fetch(
        `/api/dashboard/delete-blogs/${slug}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        const data = await response.json();
        toast.error(data.message || "Failed to delete blog");
        return;
      }

      toast.success("Blog deleted successfully");
      fetchBlogs(currentPage);
    } catch (err) {
      console.error("Error deleting blog:", err);
      toast.error("An error occurred while deleting the blog");
    }
  };

  if (!hydrated) return null;
  if (!authChecked) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Redirecting to login...</div>;

  return (
    <DashboardLayout>
      <ToastContainer />
      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 mt-3 px-10">
        {[
          { label: "Total Blogs", count: totalBlogs },
          { label: "Total Magazines", count: totalMagazines },
        ].map((item, index) => (
          <div
            key={index}
            className="bg-gradient-to-r from-slate-800 to-slate-700 text-white shadow-xl rounded-2xl p-6"
          >
            <div className="text-sm text-slate-300 mb-2">{item.label}</div>
            <div className="flex justify-between items-center">
              <span className="text-2xl font-semibold">{item.count}</span>
              <button className="text-sm text-green-400 hover:underline">
                View All
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Blogs Table */}
      <div className="bg-white shadow-xl rounded-2xl p-4 sm:p-6">
        <div className="text-lg font-bold mb-4 text-gray-800">
          Latest Blogs
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left text-gray-600 whitespace-nowrap">
            <thead>
              <tr className="text-xs text-gray-500 uppercase border-b hidden md:table-row">
                <th className="py-3">S.no</th>
                <th>Image</th>
                <th>Title</th>
                <th>Date</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-3 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="py-3 text-center text-red-500">
                    {error}
                  </td>
                </tr>
              ) : blogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-3 text-center text-gray-500">
                    No blogs available
                  </td>
                </tr>
              ) : (
                blogs.map((blog, index) => (
                  <tr
                    key={blog.blog_id}
                    className="border-b hover:bg-gray-50 transition md:table-row flex flex-col md:flex-row mb-4 md:mb-0"
                  >
                    <td className="py-3 font-medium">
                      {(currentPage - 1) * blogsPerPage + index + 1}
                    </td>
                    <td className="py-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getImageUrl(blog.blog_feature_image)}
                        alt="Blog"
                        className="object-cover rounded-md shadow-sm"
                        style={{ width: "80px", height: "60px" }}
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=150&q=80";
                        }}
                      />
                    </td>
                    <td className="py-2 px-2">{blog.blog_title}</td>
                    <td className="py-2 px-2">
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                        {blog.formatted_blog_date ??
                          (blog.blog_timestamp
                            ? new Date(blog.blog_timestamp).toLocaleDateString("en-GB")
                            : blog.blog_date ??
                              blog.createdAt ??
                              "N/A")}
                      </span>
                    </td>
                    <td className="p-3 text-center space-x-3 text-gray-600">
                      <button
                        title="View"
                        className="hover:text-blue-500"
                      >
                        <FaEye />
                      </button>
                      <button
                        title="Edit"
                        onClick={() =>
                          router.push(`/dashboard/edit-blog/${blog.blog_slug}`)
                        }
                        className="hover:text-yellow-500"
                      >
                        <FaEdit />
                      </button>
                      <button
                        title="Delete"
                        onClick={() => deleteBlog(blog.blog_slug)}
                        className="hover:text-red-500"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-6 flex justify-center items-center space-x-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="bg-gray-600 text-white hover:bg-fuchsia-900 py-2 px-4 rounded-md disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-gray-700 font-semibold">{`Page ${currentPage}`}</span>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage * blogsPerPage >= totalBlogs}
            className="bg-gray-600 text-white hover:bg-fuchsia-900 py-2 px-4 rounded-md disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardHome;
