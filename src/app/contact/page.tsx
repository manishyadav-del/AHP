"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Breadcrumbs from '@/components/Breadcrumbs';

// Define the shape of a recent post
interface RecentPost {
  id: number;
  title: string;
  date: string;
}

// Reusable component for the social media icons
const SocialIcons = () => (
  <div className="flex space-x-3">
    <a href="#" aria-label="Facebook" className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white hover:bg-blue-700 transition-colors transform hover:scale-110 shadow-md">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.477 2 2 6.477 2 12c0 5.109 3.73 9.351 8.583 9.941V14.18H7.31v-2.18h3.273V9.73c0-3.238 1.977-5.006 4.87-5.006 1.385 0 2.57.103 2.91.148v3.352h-1.99c-1.57 0-1.876.748-1.876 1.84v2.446h3.754l-.6 3.12h-3.154V21.941c4.853-.59 8.583-4.832 8.583-9.941 0-5.523-4.477-10-10-10z"/>
      </svg>
    </a>
    <a href="#" aria-label="Instagram" className="w-10 h-10 rounded-full bg-pink-500 flex items-center justify-center text-white hover:bg-pink-600 transition-colors transform hover:scale-110 shadow-md">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.585.016 4.85.07c3.251.148 4.793 1.69 4.939 4.94.054 1.264.07 1.646.07 4.85s-.016 3.585-.07 4.85c-.148 3.251-1.69 4.793-4.94 4.939-1.265.054-1.646.07-4.85.07s-3.585-.016-4.85-.07c-3.251-.148-4.793-1.69-4.939-4.94-.054-1.265-.07-1.646-.07-4.85s.016-3.585.07-4.85c.148-3.251 1.69-4.793 4.94-4.939 1.265-.054 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.201-6.78 2.623-6.981 6.981-.058 1.28-.072 1.688-.072 4.947s.014 3.667.072 4.947c.201 4.358 2.623 6.78 6.981 6.981 1.28.058 1.688.072 4.947.072s3.667-.014 4.947-.072c4.358-.201 6.78-2.623 6.981-6.981.058-1.28.072-1.688.072-4.947s-.014-3.667-.072-4.947c-.201-4.358-2.623-6.78-6.981-6.981-1.28-.058-1.688-.072-4.947-.072zm0 5.867a6.133 6.133 0 100 12.267 6.133 6.133 0 000-12.267zm0 10.133a4 4 0 110-8 4 4 0 010 8zm6.54-10.92a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z"/>
      </svg>
    </a>
    <a href="#" aria-label="LinkedIn" className="w-10 h-10 rounded-full bg-blue-800 flex items-center justify-center text-white hover:bg-blue-900 transition-colors transform hover:scale-110 shadow-md">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.769s.784-1.769 1.75-1.769c.966 0 1.75.79 1.75 1.769s-.783 1.769-1.75 1.769zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
      </svg>
    </a>
    <a href="#" aria-label="YouTube" className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white hover:bg-red-700 transition-colors transform hover:scale-110 shadow-md">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.615 3.184c-1.121-.081-2.19-.153-3.21-.194-1.229-.053-2.483-.081-3.775-.081s-2.546.028-3.775.081c-1.02.041-2.089.113-3.21.194-2.553.183-4.52 1.942-4.664 4.495-.08 1.439-.125 2.946-.125 4.498s.045 3.059.125 4.498c.144 2.553 2.111 4.312 4.664 4.495 1.121.081 2.19.153 3.21.194 1.229.053 2.483.081 3.775.081s2.546-.028 3.775-.081c1.02-.041 2.089-.113 3.21-.194 2.553-.183 4.52-1.942 4.664-4.495.08-1.439.125-2.946.125-4.498s-.045-3.059-.125-4.498c-.144-2.553-2.111-4.312-4.664-4.495zM9 16.32v-8.64l6.236 4.32-6.236 4.32z"/>
      </svg>
    </a>
  </div>
);

const ContactUsPage: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // useEffect hook to fetch data from the backend
  useEffect(() => {
    // Simulated API call to fetch recent posts
    const fetchRecentPosts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Here you would replace this with your actual fetch request
        // const response = await fetch('/api/recent-posts');
        // const data = await response.json();
        // setRecentPosts(data);

        // This is a placeholder for a real API call.
        const mockData: RecentPost[] = [
          {
            id: 1,
            title: "Men's Health Unlocked: A Step-by-Step Guide to Lasting Wellness",
            date: "June 20, 2025",
          },
          {
            id: 2,
            title: "The Future of Wellness: Insights into Modern Health Trends",
            date: "June 18, 2025",
          },
          {
            id: 3,
            title: "The Holistic You: A Complete Guide to Mind-Body Well-being",
            date: "June 13, 2025",
          },
          {
            id: 4,
            title: "The Sleep Revolution: Master Your Rest for Optimal Health",
            date: "June 11, 2025",
          },
        ];

        // Simulate a network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setRecentPosts(mockData);
      } catch (err) {
        console.error("Failed to fetch recent posts:", err);
        setError("Failed to load recent posts. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentPosts();
  }, []); // The empty dependency array ensures this effect runs only once on mount

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    
    setShowSuccessMessage(true);
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 5000);
    
    setFormData({ name: '', email: '', message: '' });
  };

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Contact Us', href: '/contact' },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-23 px-4 sm:px-6 lg:px-8 font-sans antialiased">
      {showSuccessMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-xl z-50 animate-fadeInOut">
          Thank you for your message! We will get back to you shortly.
        </div>
      )}

      <div className="container mx-auto max-w-[1400px] flex flex-col lg:flex-row gap-3">
        
        <main className="flex-1 bg-white rounded-2xl shadow-2xl p-8 md:p-12 lg:p-16 border border-gray-100">
          <Breadcrumbs breadcrumbs={breadcrumbs} />

          <div className="mb-8">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 leading-tight">Contact Us</h1>
          </div>

          <p className="text-gray-600 leading-relaxed text-base sm:text-md mb-6">
            We want to hear from you! If you have any questions or feedback, just use the form below. Your thoughts matter to us, so please get in touch!
          </p>
          <div className="text-gray-600 mb-8">
            <p className="mb-2"><strong className="font-semibold text-gray-900 text-lg">Email:</strong> <a href="mailto:info@ahealthplace.com" className="text-blue-400 hover:text-gray-600 hover:underline transition-colors ml-1">info@ahealthplace.com</a></p>
            <p><strong className="font-semibold text-gray-900 text-lg">Phone:</strong> <a href="tel:+17863712232" className='text-blue-400 hover:text-gray-600 transition-colors ml-1'>+1-786-371-2232</a></p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label htmlFor="name" className="block text-gray-800 font-semibold mb-2">Your name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-300"
                  required
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-gray-800 font-semibold mb-2">Your email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-300"
                  required
                />
              </div>
            </div>
            <div className="mb-8">
              <label htmlFor="message" className="block text-gray-800 font-semibold mb-2">Your message</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={4}
                className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-300"
                required
              ></textarea>
            </div>
            <div className="text-center">
              <button
                type="submit"
                className="w-full max-w-sm px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-offset-2"
              >
                SUBMIT
              </button>
            </div>
          </form>

          <div className="mt-12 text-sm text-gray-500 text-center">
            <p>
              Published By : DO IT FOR ME LLC : 30 N Gould St, #24999, Sheridan, WY 82801
            </p>
          </div>
        </main>

        <aside className="w-full lg:w-110 bg-white rounded-2xl shadow-2xl p-8 md:p-12 lg:p-16 mt-8 lg:mt-0 border border-gray-100">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Follow us</h2>
            <SocialIcons />
          </div>

          <hr className="my-8 border-gray-200" />

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Posts</h2>
            {isLoading ? (
              <p className="text-gray-500">Loading recent posts...</p>
            ) : error ? (
              <p className="text-red-500">{error}</p>
            ) : (
              <ul className="space-y-8">
                {recentPosts.map((post) => (
                  <li key={post.id}>
                    <Link href={`/blogs/${post.id}`} className="flex items-start space-x-4 group">
                      <div className="flex-shrink-0">
                        <Image
                          src={`/Logo-web.png`}
                          alt={post.title}
                          width={80}
                          height={80}
                          className="rounded-md object-cover transition-transform group-hover:scale-105"
                        />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{post.title}</h3>
                        <p className="text-xs text-gray-500 mt-1">{post.date}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
      
      <style jsx>{`
        @keyframes fadeInOut {
          0%, 100% { opacity: 0; transform: translate(-50%, 20px); }
          10%, 90% { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-fadeInOut {
          animation: fadeInOut 5s ease-in-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ContactUsPage;
