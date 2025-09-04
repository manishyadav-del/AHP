"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const navLinks = [
  { name: 'HOME', href: '/' },
  { name: 'PUBLICATIONS', href: '/publication' },
  { name: 'BLOGS', href: '/blogs' },
  { name: 'ABOUT US', href: '/about-us' },
  { name: 'CONTACT', href: '/contact' },
];

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white shadow-md font-sans antialiased">
      <div className="container mx-auto px-4 py-4 md:py-6 flex items-center justify-between max-w-[1400px]">

        {/* --- Mobile Layout (Logo, Menu Button) --- */}
        <div className="flex w-full items-center justify-between md:hidden">
          {/* Logo on the left */}
          <Link href="/">
            <Image
              src="/Logo-web.png"
              alt="A Health Place Logo"
              width={350}
              height={600}
              className="w-auto h-auto max-h-[60px]"
            />
          </Link>

          {/* Hamburger menu button on the right */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-gray-700 hover:text-[#4ccbc4] focus:outline-none focus:text-[#4ccbc4] transition-colors duration-200"
            aria-label="Toggle navigation menu"
          >
            <svg
              className="h-8 w-8"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* --- Desktop Layout (Full Horizontal) --- */}
        <div className="hidden md:flex flex-1 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/">
              <Image
                src="/Logo-web.png"
                alt="A Health Place Logo"
                width={350}
                height={600}
                className="w-auto h-auto max-h-[60px]"
              />
            </Link>
          </div>

          {/* Main Navigation for desktop */}
          <nav className="flex-1 px-8">
            <ul className="flex justify-center space-x-8">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-lg font-semibold text-gray-700 hover:text-[#4ccbc4] transition-colors duration-200 uppercase">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Search Bar for desktop */}
          <div className="relative flex items-center w-64">
            <input
              type="text"
              placeholder="Search..."
              className="py-2 pl-4 pr-10 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4ccbc4] focus:border-transparent transition-all duration-300 shadow-sm w-full"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#4ccbc4] transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu - Toggled by the hamburger button, slides in from the left */}
      <nav className={`fixed top-0 left-0 h-full w-full bg-white shadow-lg transform transition-transform duration-300 ease-in-out ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col py-8 px-4 h-full">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Menu</h2>
            <button
              onClick={() => setIsMenuOpen(false)}
              className="text-gray-700 hover:text-[#4ccbc4] focus:outline-none"
              aria-label="Close menu"
            >
              <svg
                className="h-8 w-8"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <ul className="flex flex-col space-y-4">
            {navLinks.map((link) => (
              <li key={link.name}>
                <Link href={link.href} onClick={() => setIsMenuOpen(false)} className="block text-lg font-semibold text-gray-700 hover:text-[#4ccbc4] transition-colors duration-200 uppercase">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Header;
