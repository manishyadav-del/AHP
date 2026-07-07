// app/api/blogs/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// ─── In-memory cache (60-second TTL) ─────────────────────────────────────────
const cache = new Map<string, { data: any; ts: number }>();
const CACHE_TTL = 60_000; // 60 seconds

function getCached(key: string) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}
function setCache(key: string, data: any) {
  cache.set(key, { data, ts: Date.now() });
}
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      blog_slug,
      blog_title,
      blog_description,
      blog_category_id,
      blog_feature_image,
      blog_content,
      status
    } = body;

    if (!blog_slug || !blog_title || !blog_content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';

    // Handle potential duplicate slugs for the site
    const existing = await prisma.post.findUnique({
      where: {
        siteId_slug: { siteId, slug: blog_slug }
      }
    });

    if (existing) {
      return NextResponse.json({ error: 'A blog post with this slug already exists' }, { status: 400 });
    }

    // Link a media image if provided as URL
    let featuredImageId: string | undefined;
    if (blog_feature_image) {
      const media = await prisma.media.create({
        data: {
          siteId,
          fileName: `${blog_slug}-feature-image`,
          publicId: `${blog_slug}-feature-image`,
          url: blog_feature_image,
          secureUrl: blog_feature_image,
          isImage: true,
        }
      });
      featuredImageId = media.id;
    }

    // Insert blog using Prisma
    const post = await prisma.post.create({
      data: {
        siteId,
        slug: blog_slug,
        title: blog_title,
        excerpt: blog_description || '',
        contentJson: blog_content,
        status: status === '1' || status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
        publishedAt: new Date(),
        featuredImageId,
        ...(blog_category_id ? {
          categories: {
            connect: { id: blog_category_id }
          }
        } : {}),
      }
    });

    return NextResponse.json({ message: 'Blog saved successfully', post });
  } catch (error) {
    console.error('Error saving blog:', error);
    return NextResponse.json({ error: 'Failed to save blog' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get('title');
  const category = searchParams.get('category');
  const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';

  const cacheKey = `list:${siteId}:${title ?? ''}:${category ?? ''}`;
  const hit = getCached(cacheKey);
  if (hit) return NextResponse.json(hit);

  try {
    const posts = await prisma.post.findMany({
      where: {
        siteId,
        status: 'PUBLISHED',
        deletedAt: null,
        ...(title ? { title: { contains: title } } : {}),
        ...(category ? { categories: { some: { name: category } } } : {}),
      },
      include: {
        categories: true,
        featuredImage: true,
        author: { select: { id: true, name: true, email: true } },
      },
      orderBy: { publishedAt: 'desc' },
    });

    // Map to legacy structure expected by public page fallbacks
    const mapped = posts.map((post: any) => {
      const primaryCategory = post.categories[0];
      return {
        blog_id: post.id,
        blog_slug: post.slug,
        blog_title: post.title,
        blog_description: post.excerpt || '',
        blog_tag: '',
        blog_category_id: primaryCategory?.id || '',
        category_name: primaryCategory?.name || 'Uncategorized',
        blog_feature_image: post.featuredImage?.secureUrl || post.featuredImage?.url || '/technology.jpg',
        blog_content: post.contentJson || '',
        blog_author: post.author?.name || post.author?.email || 'Admin',
        blog_date: post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US') : '',
        status: '1',
      };
    });

    setCache(cacheKey, mapped);
    return NextResponse.json(mapped);
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return NextResponse.json([], { status: 500 });
  }
}
