// pages/_app.tsx
import type { AppProps } from 'next/app';
import './globals.css'; 

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <main className="min-h-screen">
        {/* <Component {...pageProps} /> */}
      </main>
    </>
  );
}

export default MyApp;