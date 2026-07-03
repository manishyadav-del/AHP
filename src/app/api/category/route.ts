import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const filterSlug = searchParams.get('slug');
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || "ahealthplace";

    // Fetch all categories for the site
    const categories = await prisma.category.findMany({
      where: { siteId, deletedAt: null },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    // Fetch published posts for the site
    const posts = await prisma.post.findMany({
      where: { siteId, status: "PUBLISHED", deletedAt: null },
      orderBy: { publishedAt: "desc" },
      include: {
        categories: true,
        featuredImage: true,
        author: { select: { name: true, email: true } },
      },
    });

    // Map categories to the legacy schema expected by the frontend UI
    const categoryMap = categories.map((cat) => {
      const catPosts = posts
        .filter((post) => post.categories.some((c) => c.id === cat.id))
        .map((post) => ({
          blog_id: post.id,
          blog_slug: post.slug,
          blog_title: post.title,
          blog_description: post.excerpt || '',
          blog_tag: '',
          blog_category_id: cat.id,
          blog_feature_image: post.featuredImage?.secureUrl || post.featuredImage?.url || '/technology.jpg',
          blog_content: post.contentJson || '',
          blog_author: post.author?.name || post.author?.email?.split('@')[0] || 'Admin',
          blog_date: post.publishedAt || post.createdAt,
          status: '1',
          category_name: cat.name,
          category_slug: cat.slug,
        }));

      return {
        category_id: cat.id,
        category_name: cat.name,
        category_slug: cat.slug,
        blogs: catPosts,
      };
    });

    // If filtering by slug, only return that category
    if (filterSlug) {
      const filteredCategory = categoryMap.find(
        (cat) => cat.category_slug === filterSlug
      );
      if (!filteredCategory) {
        return NextResponse.json(
          { error: 'Category not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({ data: filteredCategory });
    }

    return NextResponse.json({ data: categoryMap });
  } catch (error) {
    console.error('Error fetching categories and blogs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories and blogs' },
      { status: 500 }
    );
  }
}
