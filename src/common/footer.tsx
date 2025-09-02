'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubscribe = async(e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      setStatus('Please enter a valid email.');
      return;
    }

    try{
      const res = await fetch('api/subscribe',{
        method: 'POST',
        headers : {
          'Content-Type' : 'application/json',
        },
        body: JSON.stringify({email})
      });
      const data = await res.json();

      if(res.ok){
        setStatus('Thank for subscribing!');
        setEmail('');

        setTimeout(() => {
          setStatus('');
        },3000)
      }else {
        setStatus( 'already subscrbe');  

        setTimeout(() => {
          setStatus('');
        },3000)
      }
    } catch(err){
      setStatus('Network error. Please try again')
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
                <a href="#" className="text-gray-400 hover:text-[#4ccbc4] transition">ahealthplace@gmail.com</a>
              </li>
            </ul>

            <form onSubmit={handleSubscribe} className="space-y-3 w-full mb-1 mt-3">
              <input
                type="email"
                placeholder="Enter your email address"
                className="font-stretch-50% w-full px-3 py-2 bg-gray-700 text-white text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-[#4ccbc4]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
             <div className="flex justify-center mb-2">
               <div className="group inline-block rounded-full justify-center bg-[#4ccbc4] transition duration-300 hover:bg-blue-500">
                <button
                  type="submit"
                  className="px-6 py-2 text-white text-sm font-medium focus:outline-none"
                >
                  Subscribe
                </button>
              </div>
             </div>

              {status && <p className="text-xs text-green-400">{status}</p>}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-10 pt-6 text-sm flex flex-col md:flex-row justify-between items-center text-gray-400">
          <p>
            © {new Date().getFullYear()} <span className="font-bold hover:text-white transition">
              <a href="https://ahealthplace.com">AHEALTHPLACE</a>
            </span> - Managed by <span className="font-bold hover:text-white transition">
              <a href="https://doitforme.llc/" target='_blank'>DO IT FOR ME LLC</a>
            </span> All Rights Reserved.</p>
          <div className="flex space-x-4 mt-2 md:mt-0">
            <Link href="/about" className="hover:text-white transition">About</Link>
            <Link href="/privacy" className="hover:text-white transition">Privacy & Policy</Link>
            <Link href="/terms" className="hover:text-white transition">Terms & Condition</Link>
            <Link href="/contact" className="hover:text-white transition">Contact Us</Link>
          </div>
        </div>
      </div>

    </footer>
  );
};

export default Footer;
