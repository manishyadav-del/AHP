import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const componentName = searchParams.get("name");
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace";

    if (!componentName) {
      return NextResponse.json({ error: "Component name is required" }, { status: 400 });
    }

    const settings = await prisma.globalSettings.findUnique({
      where: { siteId },
      select: {
        compliance: true,
        websiteSettings: true,
        header: true,
      },
    });

    if (componentName === "CookieConsent") {
      const compliance = settings?.compliance || {};
      return NextResponse.json({
        success: true,
        data: {
          text: compliance.cookieConsentMessage || "We use cookies to ensure that we give you the best experience on our website. If you continue to use this site we will assume that you are happy with it.",
          buttonText: compliance.acceptButtonText || "Ok",
          backgroundColor: compliance.bannerBgColor || "#4ccbc4",
          isEnabled: compliance.cookieConsentEnabled ?? true,
        },
      });
    }

    if (componentName === "BlogHeroSection") {
      const websiteSettings = settings?.websiteSettings || {};
      const header = settings?.header || {};
      return NextResponse.json({
        success: true,
        data: {
          title: websiteSettings.blogHeroTitle || header.blogHeroTitle || "Featured Posts",
          subtitle: websiteSettings.blogHeroSubtitle || header.blogHeroSubtitle || "Read our latest news, stories, and health tips.",
          background: websiteSettings.blogHeroBackground || "#f3f4f6",
        },
      });
    }

    // Default fallback for any other component
    return NextResponse.json({
      success: true,
      data: {},
    });
  } catch (err) {
    console.error("GET /api/components/data error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
