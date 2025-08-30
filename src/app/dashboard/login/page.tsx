"use client";

import React, { useState } from 'react';

const App = () => {
  const [view, setView] = useState('login'); // 'login' or 'forgotPassword'
  const [errors, setErrors] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginMessage, setLoginMessage] = useState(null);
  
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState(null);
  const [resetLoading, setResetLoading] = useState(false);

  // Handle input changes for login form
  const handleInput = (event) => {
    const { name, value } = event.target;
    if (name === 'email') setEmail(value);
    if (name === 'password') setPassword(value);
  };

  // Handle input changes for forgot password form
  const handleResetInput = (event) => {
    setResetEmail(event.target.value);
  };

  // Handle login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors('');
    setLoginMessage(null);

    try {
      const res = await fetch('/api/dashboard/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        // Assume successful login, now check status from server
        const statusRes = await fetch('/api/dashboard/admin/status-admin');
        const statusData = await statusRes.json();

        if (statusData.isAuthenticated) {
          // Success case.
          console.log("Authentication successful! User ID:", statusData.user.id);
          setLoginMessage({ type: 'success', text: 'Login successful. Redirecting...' });
          // In a real app, you would dispatch and navigate.
        } else {
          setErrors('Authentication failed. Please try again.');
        }
      } else {
        setErrors(data.error || 'Login failed.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setErrors('Something went wrong. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Handle password reset form submission
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    setResetMessage(null);

    try {
      const res = await fetch('/api/dashboard/admin/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail }),
      });

      const data = await res.json();

      if (res.ok) {
        setResetMessage({ type: 'success', text: 'If an account with that email exists, a password reset link has been sent.' });
      } else {
        setResetMessage({ type: 'error', text: data.error || 'Something went wrong. Please try again.' });
      }
    } catch (err) {
      console.error('Password reset error:', err);
      setResetMessage({ type: 'error', text: 'Something went wrong. Please try again later.' });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-slate-900 transition-colors duration-500">
      {/* Background circles for visual flair */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob"></div>
        <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/2 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>
      
      {/* Login Card */}
      <div className="relative z-10 w-full max-w-sm p-8 md:p-10 rounded-3xl shadow-2xl bg-white dark:bg-slate-800 backdrop-blur-md border border-gray-200 dark:border-gray-700 transform transition-all duration-500 hover:scale-[1.02]">
        {view === 'login' ? (
          <>
            <h1 className="text-3xl font-extrabold text-center text-slate-900 dark:text-white mb-2">Sign In</h1>
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-8">Admin Dashboard</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={email}
                    onChange={handleInput}
                    required
                    className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors duration-300"
                    placeholder="you@example.com"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={password}
                    onChange={handleInput}
                    required
                    className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors duration-300"
                    placeholder="••••••••"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </span>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setView('forgotPassword')}
                  className="text-sm font-medium text-indigo-500 hover:underline transition-colors duration-300"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 font-bold rounded-xl transition-all duration-300 shadow-lg ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700'
                }`}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>

              {(errors || loginMessage) && (
                <div className={`mt-4 p-3 text-sm rounded-lg text-center ${errors ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                  {errors || loginMessage.text}
                </div>
              )}
            </form>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-extrabold text-center text-slate-900 dark:text-white mb-2">Forgot Password</h1>
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-8">Enter your email to receive a reset link.</p>
            
            <form onSubmit={handleResetPassword} className="space-y-6">
              <div>
                <label htmlFor="resetEmail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    id="resetEmail"
                    name="resetEmail"
                    value={resetEmail}
                    onChange={handleResetInput}
                    required
                    className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors duration-300"
                    placeholder="you@example.com"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={resetLoading}
                className={`w-full py-3 font-bold rounded-xl transition-all duration-300 shadow-lg ${
                  resetLoading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700'
                }`}
              >
                {resetLoading ? 'Sending...' : 'Send Reset Link'}
              </button>

              {resetMessage && (
                <div className={`mt-4 p-3 text-sm rounded-lg text-center ${resetMessage.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {resetMessage.text}
                </div>
              )}

              <div className="flex justify-center mt-4">
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="text-sm font-medium text-indigo-500 hover:underline transition-colors duration-300"
                >
                  Back to Login
                </button>
              </div>
            </form>
          </>
        )}
      </div>
      <style>
        {`
        @keyframes blob {
          0% {
            transform: scale(1) translate(0, 0);
          }
          33% {
            transform: scale(1.1) translate(30px, -50px);
          }
          66% {
            transform: scale(0.9) translate(-20px, 20px);
          }
          100% {
            transform: scale(1) translate(0, 0);
          }
        }
        .animate-blob {
          animation: blob 7s infinite cubic-bezier(0.6, 0.4, 0.4, 0.8);
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        `}
      </style>
    </div>
  );
};

export default App;
