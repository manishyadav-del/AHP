import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { headers } from "next/headers";
import prisma from "@/lib/prisma";

// ── Backend shell imports ─────────────────────────────────────────────────
import AuthProvider from "@/components/providers/SessionProvider";
import ThemeProvider from "@/components/providers/ThemeProvider";
import SessionTimeoutHandler from "@/components/utils/SessionTimeoutHandler";
import ClipboardPolyfill from "@/components/utils/ClipboardPolyfill";
import { Toaster } from "sonner";
import "@/core/listeners";

// ── Frontend imports ──────────────────────────────────────────────────────
import "react-toastify/dist/ReactToastify.css";
import Footer from "@/common/footer";
import Header from "@/common/header";
import CookieConsent from "@/components/CookieConsent";
import VisitorTracker from "@/components/VisitorTracker";
import LeadPopup from "@/components/LeadPopup";
import WhatsAppWidget from "@/components/WhatsAppWidget";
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

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

/**
 * Paths that render the admin/CRM shell instead of the public site layout.
 * Do NOT modify this unless adding a new admin-only route segment.
 */
function isAdminPath(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/crm") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/maintenance") ||
    pathname.startsWith("/preview")
  );
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";

  // ── Admin / CRM / Auth shell ────────────────────────────────────────────
  // Rendered for /admin, /crm, /login, /forgot-password, /reset-password, /preview, /maintenance
  if (isAdminPath(pathname)) {
    return (
      <html lang="en" suppressHydrationWarning>
        <head />
        <body>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <AuthProvider>
              <SessionTimeoutHandler timeoutMinutes={30} />
              <ClipboardPolyfill />
              {children}
              <Toaster richColors position="top-right" closeButton />
            </AuthProvider>
          </ThemeProvider>
        </body>
      </html>
    );
  }

  // ── Public site layout ─────────────────────────────────────────────────
  const siteId = process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace";
  let primaryColor = "#0d9488";
  let secondaryColor = "#0ea5e9";
  let accentColor = "#10b981";

  try {
    const settings = await prisma.globalSettings.findFirst({
      where: { siteId },
      select: { websiteSettings: true }
    });
    const ws = (settings?.websiteSettings as any) || {};
    if (ws.primaryColor) primaryColor = ws.primaryColor;
    if (ws.secondaryColor) secondaryColor = ws.secondaryColor;
    if (ws.accentColor) accentColor = ws.accentColor;
  } catch (err) {
    console.error("Failed to load brand colors in RootLayout:", err);
  }

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
        style={{
          ['--primary' as any]: primaryColor,
          ['--primary-dark' as any]: `color-mix(in srgb, ${primaryColor} 85%, black)`,
          ['--secondary' as any]: secondaryColor,
          ['--accent' as any]: accentColor,
        }}
      >
        <AuthProvider>
          <ReduxProvider>
            <Header />
            <main className="min-h-screen pt-20">{children}</main>
            <Footer />
            <CookieConsent />
            <VisitorTracker />
            <LeadPopup />
            <WhatsAppWidget />
            <ClipboardPolyfill />
          </ReduxProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
