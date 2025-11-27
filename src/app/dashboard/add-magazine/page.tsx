'use client';

import React, { useState, useRef } from 'react';
import { FormEvent } from 'react';
import Image from 'next/image';
import DashboardLayout from '@/components/DashboardLayout';

interface FormData {
    magazine_id: string;
    magazine_title: string;
    magazine_description: string;
    magazine_tags: string;
    magazine_cover_image: File | null;
    magazine_link: string;
    magazine_date: string;
    magazine_category: string;
    MagCloudLink: string;
    magazine_slug: string;
}

// Custom message component to replace alerts
const Message = ({ message, type, onClose }: { message: string | null; type: 'success' | 'error'; onClose: () => void }) => {
    if (!message) return null;
    const isSuccess = type === 'success';
    const bgColor = isSuccess ? 'bg-green-100 border-green-400 text-green-700' : 'bg-red-100 border-red-400 text-red-700';

    return (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 rounded-lg border-l-4 p-4 shadow-md z-50 transition-transform duration-300 transform scale-100 ${bgColor}`} role="alert">
            <div className="flex items-center">
                <div className="ml-3">
                    <p className="text-sm leading-5 font-medium">{message}</p>
                </div>
                <div className="ml-auto pl-3">
                    <div className="-mx-1.5 -my-1.5">
                        <button type="button" onClick={onClose} className="inline-flex rounded-md p-1.5 text-black hover:bg-gray-200 focus:outline-none focus:bg-gray-200 transition ease-in-out duration-150">
                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const MagazinePostForm = () => {
    const [message, setMessage] = useState<string | null>(null);
    const [messageType, setMessageType] = useState<'success' | 'error'>('success');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [values, setValues] = useState<FormData>({
        magazine_id: '',
        magazine_title: '',
        magazine_description: '',
        magazine_tags: '',
        magazine_cover_image: null,
        magazine_link: '',
        magazine_date: '',
        magazine_category: '',
        MagCloudLink: '',
        magazine_slug: '',
    });

    const imageInputRef = useRef<HTMLInputElement>(null);

    const showMessage = (msg: string, type: 'success' | 'error') => {
        setMessage(msg);
        setMessageType(type);
        setTimeout(() => setMessage(null), 5000);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const required: (keyof FormData)[] = [
            'magazine_id',
            'magazine_title',
            'magazine_description',
            'magazine_tags',
            'magazine_cover_image',
            'magazine_link',
            'magazine_date',
            'magazine_category',
            'MagCloudLink',
            'magazine_slug',
        ];

        if (required.some((field) => !values[field])) {
            showMessage('Please fill in all necessary data', 'error');
            setIsSubmitting(false);
            return;
        }

        try {
            const formData = new FormData();
            for (const key in values) {
                const value = values[key as keyof FormData];
                if (value !== null) {
                    formData.append(key, value as string | Blob);
                }
            }

            const res = await fetch('/api/dashboard/magazine/add-magazine', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();
            if (res.ok) {
                showMessage('Magazine post saved successfully!', 'success');
                setValues({
                    magazine_id: '',
                    magazine_title: '',
                    magazine_description: '',
                    magazine_tags: '',
                    magazine_cover_image: null,
                    magazine_link: '',
                    magazine_date: '',
                    magazine_category: '',
                    MagCloudLink: '',
                    magazine_slug: '',
                });
                if (imageInputRef.current) {
                    imageInputRef.current.value = '';
                }
            } else {
                showMessage(data.message || 'Something went wrong!', 'error');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            showMessage('Failed to submit. Please try again.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="min-h-screen bg-gray-100 dark:bg-gray-900 font-sans antialiased text-gray-800 dark:text-gray-200 p-4 sm:p-6 lg:p-8">
                <Message message={message} type={messageType} onClose={() => setMessage(null)} />
                <div className="max-w-4xl mx-auto rounded-xl border border-gray-300 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
                    <div className="border-b border-gray-300 py-5 px-6 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Post a Magazine</h3>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="p-6 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="magazine_id" className="mb-2 block text-black dark:text-white">Magazine ID</label>
                                    <input
                                        id="magazine_id"
                                        type="text"
                                        value={values.magazine_id}
                                        placeholder="Enter magazine ID"
                                        onChange={(e) => setValues({ ...values, magazine_id: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="magazine_title" className="mb-2 block text-black dark:text-white">Magazine Title</label>
                                    <input
                                        id="magazine_title"
                                        type="text"
                                        value={values.magazine_title}
                                        placeholder="Enter title"
                                        onChange={(e) => setValues({ ...values, magazine_title: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                                <div> {/* ✅ ADD THIS SECTION */}
                                    <label htmlFor="magazine_slug" className="mb-2 block text-black dark:text-white">Magazine Slug</label>
                                    <input
                                        id="magazine_slug"
                                        type="text"
                                        value={values.magazine_slug}
                                        placeholder="Enter slug (e.g., my-magazine-title)"
                                        onChange={(e) => setValues({ ...values, magazine_slug: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="magazine_tags" className="mb-2 block text-black dark:text-white">Magazine Tags</label>
                                    <input
                                        id="magazine_tags"
                                        type="text"
                                        value={values.magazine_tags}
                                        placeholder="Enter tags"
                                        onChange={(e) => setValues({ ...values, magazine_tags: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="magazine_link" className="mb-2 block text-black dark:text-white">Magazine Link</label>
                                    <input
                                        id="magazine_link"
                                        type="text"
                                        value={values.magazine_link}
                                        placeholder="Enter magazine link"
                                        onChange={(e) => setValues({ ...values, magazine_link: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="magazine_cover_image" className="mb-2 block text-black dark:text-white">Cover Image</label>
                                    <input
                                        id="magazine_cover_image"
                                        type="file"
                                        accept="image/*"
                                        ref={imageInputRef}
                                        onChange={(e) => setValues({ ...values, magazine_cover_image: e.target.files?.[0] || null })}
                                        className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="magazine_date" className="mb-2 block text-black dark:text-white">Date</label>
                                    <input
                                        id="magazine_date"
                                        type="date"
                                        value={values.magazine_date}
                                        onChange={(e) => setValues({ ...values, magazine_date: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="magazine_category" className="mb-2 block text-black dark:text-white">Category</label>
                                    <input
                                        id="magazine_category"
                                        type="text"
                                        value={values.magazine_category}
                                        placeholder="Magazine category"
                                        onChange={(e) => setValues({ ...values, magazine_category: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="MagCloudLink" className="mb-2 block text-black dark:text-white">MagCloud Link</label>
                                    <input
                                        id="MagCloudLink"
                                        type="text"
                                        value={values.MagCloudLink}
                                        placeholder="Paste MagCloud link here..."
                                        onChange={(e) => setValues({ ...values, MagCloudLink: e.target.value })}
                                        className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="magazine_description" className="mb-2 block text-black dark:text-white">Description</label>
                                <textarea
                                    id="magazine_description"
                                    placeholder="Enter description here..."
                                    rows={10}
                                    value={values.magazine_description}
                                    onChange={(e) => setValues({ ...values, magazine_description: e.target.value })}
                                    className="w-full rounded-md border border-gray-300 py-3 px-4 dark:border-gray-700 dark:bg-gray-900"
                                />
                            </div>

                            <div className="flex justify-end gap-4 pt-4">
                                <button
                                    type="button"
                                    className="rounded-lg border border-gray-300 py-2 px-6 text-gray-800 hover:bg-gray-100 dark:border-gray-700 dark:text-white dark:hover:bg-gray-700"
                                    onClick={() => {
                                        setValues({
                                            magazine_id: '', magazine_title: '', magazine_description: '', magazine_tags: '',
                                            magazine_cover_image: null, magazine_link: '', magazine_date: '', magazine_category: '',
                                            MagCloudLink: '', magazine_slug: '',
                                        });
                                        if (imageInputRef.current) imageInputRef.current.value = '';
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className={`rounded-lg bg-green-600 py-2 px-6 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {isSubmitting ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default MagazinePostForm;