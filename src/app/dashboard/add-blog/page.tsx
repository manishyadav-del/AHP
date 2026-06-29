'use client';

import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

// ✅ Generate slug from title
const generateSlug = (str: string): string => {
  return str
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// ✅ Type definitions
interface StatusMessage {
  text: string;
  type: 'success' | 'error' | '';
}

interface BlogValues {
  title: string;
  tag: string;
  image: File | string | null;
  date: string;
  time: string;
  category: string;
  author: string;
  description: string;
  content: string;
  slug: string;
}

interface Category {
  category_id: string | number;
  category_name: string;
}

const AddBlog = () => {
  const [statusMessage, setStatusMessage] = useState<StatusMessage>({ text: '', type: '' });
  const [loading, setLoading] = useState<boolean>(false);
  const [categories, setCategories] = useState<Category[]>([]);

  const [values, setValues] = useState<BlogValues>({
    title: '',
    tag: '',
    image: null,
    date: '',
    time: '',
    author: '',
    category: '',
    description: '',
    content: '',
    slug: '',
  });

  const imageInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/dashboard/blog_category');
        const data: Category[] = await response.json();
        if (response.ok) {
          setCategories(data);
        } else {
          console.error('Failed to fetch categories');
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const image = e.target.files?.[0] ?? null;
    setValues({ ...values, image });

    if (image) {
      const ext = image.name.split('.').pop()?.toLowerCase();
      const validFormats = ['jpeg', 'jpg', 'png', 'webp'];

      if (!validFormats.includes(ext || '')) {
        setStatusMessage({ text: 'Invalid image format. Please use JPEG, JPG, PNG, or WebP.', type: 'error' });
      } else if (image.size > 500 * 1024) {
        setStatusMessage({ text: 'File size exceeds 500KB! Please upload a smaller image.', type: 'error' });
      } else {
        setStatusMessage({ text: '', type: '' });
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>, postStatus: string | number) => {
    e.preventDefault();

    const required: (keyof BlogValues)[] = ['title', 'image', 'date', 'author', 'category', 'description', 'content'];
    const missingFields = required.filter((key) => !values[key] || values[key] === '');
    if (missingFields.length > 0) {
      setStatusMessage({ text: 'Please fill in all required fields.', type: 'error' });
      return;
    }

    // Generate slug if not provided
    const finalSlug = values.slug.trim() ? values.slug.trim() : generateSlug(values.title);
    
    // Validate slug is not empty
    if (!finalSlug) {
      setStatusMessage({ text: 'Unable to generate slug. Please enter a valid title or manual slug.', type: 'error' });
      return;
    }

    if (statusMessage.type === 'error') {
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('tag', values.tag);
      formData.append('date', values.date);
      formData.append('author', values.author);
      formData.append('category', values.category);
      formData.append('description', values.description);
      formData.append('content', values.content);
      formData.append('slug', finalSlug);
      formData.append('status', String(postStatus));

      if (values.image instanceof File) {
        formData.append('image', values.image);
      }

      const response = await fetch('/api/dashboard/blog/add-blog', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to post blog');
      }

      setStatusMessage({ text: 'Blog posted successfully!', type: 'success' });
      setValues({
        title: '',
        tag: '',
        image: null,
        date: '',
        time: '',
        author: '',
        category: '',
        description: '',
        content: '',
        slug: '',
      });
      if (imageInputRef.current) imageInputRef.current.value = '';

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Something went wrong.';
      setStatusMessage({ text: errorMessage, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="px-4 sm:px-6 lg:px-8 py-8 text-black">
        <div className="rounded border border-stroke bg-white shadow-md dark:border-strokedark dark:bg-boxdark">
          <div className="border-b border-stroke py-5 px-6 dark:border-strokedark">
            <h3 className="text-lg font-semibold text-black dark:text-white">Post a Blog</h3>
          </div>

          <form onSubmit={(e) => handleSubmit(e, '1')}>
            <div className="p-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="mb-2 block text-black dark:text-white">Blog Title</label>
                  <input
                    type="text"
                    placeholder="Enter Title"
                    value={values.title}
                    onChange={(e) => setValues({ ...values, title: e.target.value })}
                    className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-black dark:text-white">Tags</label>
                  <input
                    type="text"
                    placeholder="Enter Tags"
                    value={values.tag}
                    onChange={(e) => setValues({ ...values, tag: e.target.value })}
                    className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-black dark:text-white">Manual Slug (Optional)</label>
                <input
                  type="text"
                  placeholder="Enter Slug"
                  value={values.slug}
                  onChange={(e) => setValues({ ...values, slug: e.target.value })}
                  className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                />
                <p className="text-sm text-gray-500 dark:text-gray-300">
                  If left blank, a slug will be automatically generated from the title.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <label className="mb-2 block text-black dark:text-white">Feature Image</label>
                  <input
                    type="file"
                    ref={imageInputRef}
                    onChange={handleImageChange}
                    className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                  />
                  {statusMessage.type === 'error' && <p className="text-sm text-red-500 mt-2">{statusMessage.text}</p>}
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="mb-2 block text-black dark:text-white">Date</label>
                    <input
                      type="date"
                      value={values.date}
                      onChange={(e) => setValues({ ...values, date: e.target.value })}
                      className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-black dark:text-white">Time</label>
                    <input
                      type="time"
                      value={values.time}
                      onChange={(e) => setValues({ ...values, time: e.target.value })}
                      className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="mb-2 block text-black dark:text-white">Blog Category</label>
                  <select
                    value={values.category}
                    onChange={(e) => setValues({ ...values, category: e.target.value })}
                    className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                  >
                    <option value="">Choose Category</option>
                    {categories.map((cat) => (
                      <option key={cat.category_id} value={cat.category_id}>
                        {cat.category_name}
                      </option>
                    ))}
                  </select>
                </div>
                {/* ✅ New input for Blog Author */}
                <div>
                  <label className="mb-2 block text-black dark:text-white">Blog Author</label>
                  <input
                    type="text"
                    placeholder="Enter Author Name"
                    value={values.author}
                    onChange={(e) => setValues({ ...values, author: e.target.value })}
                    className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-black dark:text-white">Description</label>
                  <textarea
                    rows={4}
                    value={values.description}
                    onChange={(e) => setValues({ ...values, description: e.target.value })}
                    className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-black dark:text-white">Content</label>
                <textarea
                  rows={10}
                  value={values.content}
                  onChange={(e) => setValues({ ...values, content: e.target.value })}
                  className="w-full rounded border border-stroke py-3 px-4 dark:border-form-strokedark dark:bg-form-input"
                />
              </div>

              {statusMessage.text && (
                <div
                  className={`p-4 rounded-md ${statusMessage.type === 'success'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                    }`}
                >
                  {statusMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-4 pt-4">
                <button
                  type="button"
                  className="rounded border border-stroke py-2 px-6 text-black hover:bg-gray-100 dark:border-strokedark dark:text-white"
                  onClick={() => {
                    setValues({
                      title: '',
                      tag: '',
                      image: null,
                      date: '',
                      time: '',
                      author: '',
                      category: '',
                      description: '',
                      content: '',
                      slug: '',
                    });
                    if (imageInputRef.current) imageInputRef.current.value = '';
                    setStatusMessage({ text: '', type: '' });
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={(e) => handleSubmit(e, 1)}
                  className={`rounded bg-green-500 py-2 px-6 text-white hover:bg-opacity-90 ${loading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  disabled={loading}
                >
                  {loading ? 'Posting...' : 'Post'}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleSubmit(e, 0)}
                  className={`rounded bg-gray-500 py-2 px-6 text-white hover:bg-opacity-90 ${loading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save as Draft'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AddBlog;
