'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      setStatus('❌ Please enter a valid email.');
      return;
    }

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (res.ok) {
        setStatus('✅ Thank you for subscribing!');
        setEmail('');
      } else {
        setStatus(`⚠️ ${data.message || 'Something went wrong.'}`);
      }

      // Clear message after 3 seconds
      setTimeout(() => setStatus(''), 3000);

    } catch (err) {
      console.error(err);
      setStatus('❌ Network error. Please try again later.');
      setTimeout(() => setStatus(''), 3000);
    }
  };

  return (
    <footer className="bg-black text-white py-12 px-6">
      <div className=' max-w-[1400px]  mx-auto'>
        <div className="  grid grid-cols-1 justify-between md:grid-cols-3 gap-12 px-6 sm:px-10 lg:px-14 py-8">

          {/* Logo & Description */}
          <div className="col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <a href="https://ahealthplace.com/">
                <Image src="/Logo-Main.png" alt="A Health Place Logo" width={500} height={500} />
              </a>

              {/* <h2 className="text-xl font-semibold">A Health Place</h2> */}
            </div>
            <p className="text-sm text-gray-400">
              A Health Place is a free to use service for all your health information needs.
              Covering all aspects of health information, treatments, coverages, and comparisons.
            </p>
          </div>


          <div className="flex flex-col justify-between h-full">


            {/* Social Media */}
            <div>
              <h3 className="text-lg font-semibold mb-2 text-[#4ccbc4]">Follow us</h3>
              <div className="flex space-x-4">
                <a href="https://www.facebook.com/ahealthplace" aria-label="Facebook"
                  className="bg-gray-800 p-2 rounded duration-300 hover:bg-[#4ccbc4] group">
                  <Facebook size={20} className="text-white group-hover:text-white transition duration-300" /></a>
                <a href="https://www.linkedin.com/company/a-health-place/" aria-label="LinkedIn"
                  className="bg-gray-800 p-2 rounded duration-300 hover:bg-[#4ccbc4] group">
                  <Linkedin size={20} className="text-white group-hover:text-white transition duration-300" /></a>
                <a href="https://www.instagram.com/ahealthplace/" aria-label="Instagram"
                  className="bg-gray-800 p-2 rounded duration-300 hover:bg-[#4ccbc4] group">
                  <Instagram size={20} className="text-white group-hover:text-white transition duration-300" /></a>
                <a href="https://www.youtube.com/@ahealthplace" aria-label="YouTube"
                  className="bg-gray-800 p-2 rounded duration-300 hover:bg-[#4ccbc4] group">
                  <Youtube size={20} className="text-white group-hover:text-white transition duration-300" /></a>
              </div>
            </div>

            {/* Barcode */}
            <div className="flex items-center mt-6">
              <a href="https://portal.issn.org/resource/ISSN/3066-5000" className="block">
                <Image src="/AHP-Web.jpg"
                  alt="ISSN Barcode"
                  width={300}
                  height={150}
                  className="object-contain w-[240px] h-auto"
                />
              </a>

            </div>

          </div>

          {/* Recent Posts */}
          <div >
            <ul className="flex flex-col gap-2 text-gray-400">
              <h1 className="mb-2 font-bold">Contact</h1>
              <li className="mt-1 mb-2">
                <p >Send us an email async function
                  <br />
                </p>
                <a href="mailto:ahealthplace@gmail.com" className="text-gray-400 hover:text-[#4ccbc4] transition"><span>ahealthplace@gmail.com</span></a>
              </li>
            </ul>

            <form onSubmit={handleSubscribe} className="w-full mt-3">
              <div className="flex items-center space-x-2 rounded-2xl">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="flex-1 px-3 py-2 bg-gray-700 text-white text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-[#4ccbc4]"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-white text-sm font-medium bg-[#4ccbc4] rounded-md hover:bg-blue-500 transition duration-300"
                >
                  Subscribe
                </button>
              </div>

              {/* Status message */}
              {status && (
                <p className="text-xs mt-2" style={{ color: status.startsWith('✅') ? '#4ccbc4' : '#f87171' }}>
                  {status}
                </p>
              )}

            </form>

          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-6 pt-4 text-sm flex flex-col lg:flex-row-reverse md:flex-col justify-between items-center text-gray-400">
          {/* Links first */}
          <div className="lg:text-right space-x-14 mb-2 flex-col lg:flex-row lg:space-x-4">
            <Link href="/about-us" className="hover:text-white transition">About</Link>
            <Link href="/privacy-policy" className="hover:text-white transition">Privacy & Policy</Link>
            <Link href="/terms-and-conditions" className="hover:text-white transition">Terms & Condition</Link>
            <Link href="/contact" className="hover:text-white transition">Contact Us</Link>
          </div>

          {/* Copyright */}
          <p className="text-center lg:text-left md:text-right mt-2">
            © {new Date().getFullYear()} <span className="font-bold hover:text-white transition">
              <a href="https://ahealthplace.com">A HEALTH PLACE</a>
            </span> - Managed by <span className="font-bold hover:text-white transition">
              <a href="https://doitforme.llc/" target="_blank" rel="noopener noreferrer">DO IT FOR ME LLC</a>
            </span> All Rights Reserved.
          </p>
        </div>

      </div>

    </footer>
  );
};

export default Footer;
