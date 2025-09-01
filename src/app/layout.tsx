import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/common/footer";
import CookieConsent from "@/components/CookieConsent";

// Import the Header and Footer components
import Header from "@/common/header";

// Import the Redux provider
import { ReduxProvider } from "@/redux/provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "A Health Place",
  description: "A free to use service for all your health information needs.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>)
 {


   await new Promise((resolve) => setTimeout(resolve, 1000));
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ReduxProvider>
          {/* Add the Header component */}
          <Header />
          
          {/* The 'children' prop renders the content of the current page */}
          <main className="min-h-screen">
            {children}
          </main>

          {/* Add the Footer component */}
          <Footer />
          <CookieConsent/>
        </ReduxProvider>
      </body>
    </html>
  );
}
