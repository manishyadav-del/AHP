import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const domain = process.env.GLOBAL_BACKEND_DOMAIN || 'localhost:3001';
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';
    const baseUrl = `http://${domain}`;

    // 1. Static Pages
    const staticPages = [
      '',
      '/about-us',
      '/services',
      '/contact',
      '/testimonials',
      '/faqs',
      '/privacy-policy',
      '/terms-and-conditions',
      '/blogs',
    ];

    // 2. Fetch published blogs from website local database using Prisma
    const blogs = await prisma.post.findMany({
      where: { siteId, status: 'PUBLISHED', deletedAt: null },
      select: { slug: true, publishedAt: true, createdAt: true }
    });

    // 3. Fetch categories from website local database using Prisma
    const categories = await prisma.category.findMany({
      where: { siteId, deletedAt: null },
      select: { slug: true }
    });

    // 4. Construct XML
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

    // Static Pages
    for (const page of staticPages) {
      xml += `  <url>\n`;
      xml += `    <loc>${baseUrl}${page}</loc>\n`;
      xml += `    <lastmod>${new Date().toISOString()}</lastmod>\n`;
      xml += `    <changefreq>weekly</changefreq>\n`;
      xml += `    <priority>${page === '' ? '1.0' : '0.8'}</priority>\n`;
      xml += `  </url>\n`;
    }

    // Dynamic Blogs
    for (const blog of blogs) {
      const dateVal = blog.publishedAt || blog.createdAt;
      const lastmod = dateVal ? new Date(dateVal).toISOString() : new Date().toISOString();
      xml += `  <url>\n`;
      xml += `    <loc>${baseUrl}/blogs/${blog.slug}</loc>\n`;
      xml += `    <lastmod>${lastmod}</lastmod>\n`;
      xml += `    <changefreq>monthly</changefreq>\n`;
      xml += `    <priority>0.6</priority>\n`;
      xml += `  </url>\n`;
    }

    // Dynamic Categories
    for (const cat of categories) {
      if (cat.slug) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/category/${cat.slug}</loc>\n`;
        xml += `    <lastmod>${new Date().toISOString()}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.5</priority>\n`;
        xml += `  </url>\n`;
      }
    }

    xml += `</urlset>`;

    return new Response(xml, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      },
    });
  } catch (error) {
    console.error('Error generating sitemap:', error);
    return NextResponse.json({ error: 'Failed to generate sitemap' }, { status: 500 });
  }
}
