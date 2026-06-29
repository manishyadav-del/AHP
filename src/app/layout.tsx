'use client';

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import 'react-toastify/dist/ReactToastify.css';
import Footer from "@/common/footer";
import CookieConsent from "@/components/CookieConsent";
import VisitorTracker from "@/components/VisitorTracker";


import Header from "@/common/header";
import LeadPopup from "@/components/LeadPopup";

// Import the Redux provider
import { ReduxProvider } from "@/redux/provider";
import { GlobalBackendProvider } from '@global/global-backend-next';
import { globalBackendClient } from '@/lib/global-backend';
import { usePathname } from "next/navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// const metadata: Metadata = {
//   title: "A Health Place",
//   description: "A free to use service for all your health information needs.",
// };


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  const pathname = usePathname();
  const isDashboardRoute = pathname.startsWith('/dashboard');
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        cz-shortcut-listen="true"
        suppressHydrationWarning
      >
        <GlobalBackendProvider client={globalBackendClient}>
          <ReduxProvider>
            {/* Add the Header component */}
            {!isDashboardRoute && <Header />}
            {/* The 'children' prop renders the content of the current page */}
            <main className="min-h-screen pt-20">
              {children}
            </main>

            {/* Add the Footer component */}
            {!isDashboardRoute && <Footer />}
            <CookieConsent />
            <VisitorTracker />
            <LeadPopup />
          </ReduxProvider>
        </GlobalBackendProvider>
      </body>
    </html>
  );
}
