// pages/_app.tsx
import type { AppProps } from 'next/app';
import './globals.css'; 
import HomePage from './category/page';


function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <main className="">
        {/* <Component {...pageProps} /> */}
       <HomePage/>
      </main>
    </>
  );
}

export default MyApp;