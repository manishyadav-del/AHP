import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

interface BlogRow extends RowDataPacket {
  blog_slug: string;
  blog_date: string;
}

interface CategoryRow extends RowDataPacket {
  category_slug: string;
}

export async function GET() {
  try {
    const domain = process.env.GLOBAL_BACKEND_DOMAIN || 'localhost:3001';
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

    // 2. Fetch published blogs from website local database
    const [blogs] = await pool.query<BlogRow[]>(
      "SELECT blog_slug, blog_date FROM blogs WHERE status = '1'"
    );

    // 3. Fetch categories from website local database
    const [categories] = await pool.query<CategoryRow[]>(
      "SELECT category_slug FROM blog_category"
    );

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
      const lastmod = blog.blog_date ? new Date(blog.blog_date).toISOString() : new Date().toISOString();
      xml += `  <url>\n`;
      xml += `    <loc>${baseUrl}/blogs/${blog.blog_slug}</loc>\n`;
      xml += `    <lastmod>${lastmod}</lastmod>\n`;
      xml += `    <changefreq>monthly</changefreq>\n`;
      xml += `    <priority>0.6</priority>\n`;
      xml += `  </url>\n`;
    }

    // Dynamic Categories
    for (const cat of categories) {
      if (cat.category_slug) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/category/${cat.category_slug}</loc>\n`;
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
