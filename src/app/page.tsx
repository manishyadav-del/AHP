// pages/_app.tsx
import type { AppProps } from 'next/app';
import './globals.css';
import HomePage from './category/page';
import BlogsPage from './blogs/page';
import Hero from '@/components/Hero';


function MyApp() {
  return (
    <>
      <main className="mb-0 mt-0">
        {/* <Component {...pageProps} /> */}
        <Hero />
        <HomePage />
        <BlogsPage />
      </main>
    </>
  );
}

export default MyApp;