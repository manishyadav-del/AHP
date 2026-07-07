import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// ─── In-memory cache (60-second TTL) ─────────────────────────────────────────
const slugCache = new Map<string, { data: any; ts: number }>();
const CACHE_TTL = 60_000;
function getCached(key: string) {
  const entry = slugCache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}
function setCache(key: string, data: any) { slugCache.set(key, { data, ts: Date.now() }); }

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const hit = getCached(slug);
  if (hit) return NextResponse.json(hit);

  try {
    console.log(`Fetching blog with slug: ${slug}`);
    const siteId = process.env.NEXT_PUBLIC_SITE_ID || 'cmr4ov7l60002uqkwt9s29udq';

    const post = await prisma.post.findFirst({
      where: {
        siteId,
        slug,
        status: 'PUBLISHED',
        deletedAt: null,
      },
      include: {
        categories: true,
        featuredImage: true,
        author: { select: { id: true, name: true, email: true } },
      }
    });

    if (!post) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
    }

    const primaryCategory = post.categories[0];
    const mapped = {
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

    setCache(slug, mapped);
    return NextResponse.json(mapped);
  } catch (error) {
    console.error('Error fetching blog:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog'},
      { status: 500 }
    );
  }
}
