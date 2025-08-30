"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

interface FormData {
  blog_title: string;
  blog_description: string;
  blog_content: string;
  blog_feature_image: string;
  blog_author: string;
  blog_tag: string;
  blog_category_id: string;
  blog_date: string;
}

const AddBlogPage = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    blog_title: '',
    blog_description: '',
    blog_content: '',
    blog_feature_image: '',
    blog_author: '',
    blog_tag: '',
    blog_category_id: '1', // Default to a category ID
    blog_date: new Date().toISOString().slice(0, 10), // Default to current date
  });
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setStatusMessage('');

    // Basic validation
    if (!formData.blog_title || !formData.blog_content || !formData.blog_author) {
      setStatusMessage('Please fill out all required fields.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/dashboard/add-blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatusMessage('Blog post added successfully!');
        setFormData({ // Reset form after success
          blog_title: '',
          blog_description: '',
          blog_content: '',
          blog_feature_image: '',
          blog_author: '',
          blog_tag: '',
          blog_category_id: '1',
          blog_date: new Date().toISOString().slice(0, 10),
        });
        // Optionally redirect the user
        // router.push('/dashboard/blogs');
      } else {
        const result = await response.json();
        setStatusMessage(`Error: ${result.message}`);
      }
    } catch (error: any) {
      console.error('Failed to submit form:', error);
      // The `error` object from a network failure or JSON parse error will not have a `.message` property
      // We can check if it's a TypeError and provide a more specific message
      if (error instanceof TypeError && error.message.includes('fetch')) {
        setStatusMessage('Network error: Unable to connect to the server. Please check your internet connection and try again.');
      } else if (error instanceof SyntaxError) {
        // This handles the case where the server returns HTML instead of JSON (the 404 case)
        setStatusMessage('An unexpected error occurred: The server did not return a valid response. Please ensure your API route is correctly configured.');
      } else {
        setStatusMessage('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 font-sans">
      <div className="w-full max-w-4xl bg-white rounded-lg shadow-md p-8 md:p-12">
        <h2 className="text-3xl font-extrabold text-gray-900 text-center mb-8">
          Add New Blog Post
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="blog_title" className="block text-sm font-medium text-gray-700">
              Blog Title
            </label>
            <input
              type="text"
              name="blog_title"
              id="blog_title"
              value={formData.blog_title}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              required
            />
          </div>

          <div>
            <label htmlFor="blog_description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              name="blog_description"
              id="blog_description"
              rows={3}
              value={formData.blog_description}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            ></textarea>
          </div>

          <div>
            <label htmlFor="blog_content" className="block text-sm font-medium text-gray-700">
              Blog Content
            </label>
            <textarea
              name="blog_content"
              id="blog_content"
              rows={10}
              value={formData.blog_content}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              required
            ></textarea>
          </div>

          <div>
            <label htmlFor="blog_feature_image" className="block text-sm font-medium text-gray-700">
              Feature Image URL
            </label>
            <input
              type="url"
              name="blog_feature_image"
              id="blog_feature_image"
              value={formData.blog_feature_image}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="blog_author" className="block text-sm font-medium text-gray-700">
                Author
              </label>
              <input
                type="text"
                name="blog_author"
                id="blog_author"
                value={formData.blog_author}
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="blog_tag" className="block text-sm font-medium text-gray-700">
                Tags
              </label>
              <input
                type="text"
                name="blog_tag"
                id="blog_tag"
                value={formData.blog_tag}
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="blog_category_id" className="block text-sm font-medium text-gray-700">
                Category
              </label>
              <select
                name="blog_category_id"
                id="blog_category_id"
                value={formData.blog_category_id}
                onChange={handleChange}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                {/* These are placeholder options. You should fetch real categories from your database. */}
                <option value="1">Health & Wellness</option>
                <option value="2">Men's Health</option>
                <option value="3">Modern Health</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="blog_date" className="block text-sm font-medium text-gray-700">
              Blog Date
            </label>
            <input
              type="date"
              name="blog_date"
              id="blog_date"
              value={formData.blog_date}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Adding...' : 'Add Blog Post'}
          </button>
        </form>
        {statusMessage && (
          <div className={`mt-4 text-center text-sm font-medium ${statusMessage.startsWith('Error') ? 'text-red-600' : 'text-green-600'}`}>
            {statusMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddBlogPage;
