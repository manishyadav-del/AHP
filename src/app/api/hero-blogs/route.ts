import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace";

    // Fetch the 4 most recent published posts for this site
    const posts = await prisma.post.findMany({
      where: {
        siteId,
        status: "PUBLISHED",
        deletedAt: null,
        publishedAt: { lte: new Date() },
      },
      orderBy: { publishedAt: "desc" },
      take: 4,
      include: {
        categories: true,
        featuredImage: true,
        author: { select: { name: true, email: true } },
      },
    });

    // Map posts to the legacy schema expected by the Hero component
    const blogs = posts.map((post) => {
      const primaryCategory = post.categories[0];
      const publishedDate = post.publishedAt || post.createdAt;
      
      const formattedDate = new Date(publishedDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).toUpperCase();

      return {
        blog_id: post.id,
        blog_slug: post.slug,
        blog_title: post.title,
        blog_description: post.excerpt || '',
        blog_feature_image: post.featuredImage?.secureUrl || post.featuredImage?.url || '/technology.jpg',
        blog_author: post.author?.name || post.author?.email?.split('@')[0] || 'Admin',
        blog_category_id: primaryCategory?.id || 0,
        category_name: primaryCategory?.name || 'Uncategorized',
        blog_date: formattedDate,
      };
    });

    return NextResponse.json({
      success: true,
      blogs,
      count: blogs.length
    });
  } catch (error) {
    console.error('Error fetching hero blogs:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch hero blogs',
      blogs: []
    }, { status: 500 });
  }
}