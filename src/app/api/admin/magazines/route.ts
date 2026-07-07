import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAuth } from '@/lib/requireAuth';

export const dynamic = 'force-dynamic';

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// GET all magazines for admin panel
export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [rows] = await pool.query('SELECT * FROM magazines ORDER BY magazine_date DESC');
    return NextResponse.json({ ok: true, magazines: rows });
  } catch (error: any) {
    console.error('GET /api/admin/magazines error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST create new magazine
export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      magazine_id,
      magazine_title,
      magazine_description,
      magazine_tags,
      magazine_cover_image,
      magazine_link,
      MagCloudLink,
      magazine_date,
      magazine_category,
      status,
      seo_title,
      seo_description,
      canonical_url,
      og_image,
      pdf_url,
      featured_articles
    } = body;

    if (!magazine_title || !magazine_date) {
      return NextResponse.json(
        { error: 'Title and Date are required fields.' },
        { status: 400 }
      );
    }

    const magId = magazine_id || `mag_${Date.now()}`;
    const slug = generateSlug(magazine_title);
    const pubDate = new Date(magazine_date);
    const formattedDate = pubDate.toISOString().slice(0, 19).replace('T', ' ');

    // Try full insert with all optional columns first; fall back to basic columns if extras don't exist
    try {
      const fullQuery = `
        INSERT INTO magazines 
          (magazine_id, magazine_title, magazine_slug, magazine_description, magazine_tags, magazine_cover_image, magazine_link, MagCloudLink, magazine_date, magazine_category, status, seo_title, seo_description, canonical_url, og_image, pdf_url, featured_articles)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const fullValues = [
        magId, magazine_title, slug,
        magazine_description || '',
        magazine_tags || '',
        magazine_cover_image || '',
        magazine_link || '',
        MagCloudLink || '',
        formattedDate,
        magazine_category || 'General',
        status || 'PUBLISHED',
        seo_title || '',
        seo_description || '',
        canonical_url || '',
        og_image || '',
        pdf_url || '',
        featured_articles || ''
      ];
      await pool.execute(fullQuery, fullValues);
    } catch (insertErr: any) {
      // If it fails due to unknown columns, fall back to base columns only
      if (insertErr.code === 'ER_BAD_FIELD_ERROR') {
        const baseQuery = `
          INSERT INTO magazines 
            (magazine_id, magazine_title, magazine_slug, magazine_description, magazine_tags, magazine_cover_image, magazine_link, MagCloudLink, magazine_date, magazine_category)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const baseValues = [
          magId, magazine_title, slug,
          magazine_description || '',
          magazine_tags || '',
          magazine_cover_image || '',
          magazine_link || '',
          MagCloudLink || '',
          formattedDate,
          magazine_category || 'General',
        ];
        await pool.execute(baseQuery, baseValues);
        return NextResponse.json({ 
          ok: true, 
          message: 'Magazine saved (DB migration needed for full features). Visit /api/admin/magazines/setup to upgrade.', 
          slug,
          needsMigration: true 
        });
      }
      throw insertErr;
    }

    return NextResponse.json({ ok: true, message: 'Magazine saved successfully.', slug });
  } catch (error: any) {
    console.error('POST /api/admin/magazines error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
