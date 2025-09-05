// pages/_app.tsx
import type { AppProps } from 'next/app';
import './globals.css'; 
import HomePage from './category/page';
import BlogsPage from './blogs/page';


function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <main className="mb-0 mt-0">
        {/* <Component {...pageProps} /> */}
       <HomePage/>
       <BlogsPage />
      </main>
    </>
  );
}

export default MyApp;