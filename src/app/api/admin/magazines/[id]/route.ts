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

// GET single magazine
export async function GET(req: Request, { params }: { params: any }) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const [rows]: any = await pool.query('SELECT * FROM magazines WHERE idMagazines = ? LIMIT 1', [id]);
    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'Magazine not found' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, magazine: rows[0] });
  } catch (error: any) {
    console.error('GET /api/admin/magazines/[id] error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// PUT update magazine
export async function PUT(req: Request, { params }: { params: any }) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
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

    const slug = generateSlug(magazine_title);
    const pubDate = new Date(magazine_date);
    const formattedDate = pubDate.toISOString().slice(0, 19).replace('T', ' ');

    // Try full update with all optional columns; fall back to base if they don't exist
    try {
      const fullQuery = `
        UPDATE magazines 
        SET 
          magazine_id = ?, 
          magazine_title = ?, 
          magazine_slug = ?, 
          magazine_description = ?, 
          magazine_tags = ?, 
          magazine_cover_image = ?, 
          magazine_link = ?, 
          MagCloudLink = ?, 
          magazine_date = ?, 
          magazine_category = ?, 
          status = ?,
          seo_title = ?,
          seo_description = ?,
          canonical_url = ?,
          og_image = ?,
          pdf_url = ?,
          featured_articles = ?
        WHERE idMagazines = ?
      `;
      const fullValues = [
        magazine_id,
        magazine_title,
        slug,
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
        featured_articles || '',
        id
      ];
      await pool.execute(fullQuery, fullValues);
    } catch (updateErr: any) {
      // Fall back to base columns only if extended columns don't exist
      if (updateErr.code === 'ER_BAD_FIELD_ERROR') {
        const baseQuery = `
          UPDATE magazines 
          SET 
            magazine_id = ?, 
            magazine_title = ?, 
            magazine_slug = ?, 
            magazine_description = ?, 
            magazine_tags = ?, 
            magazine_cover_image = ?, 
            magazine_link = ?, 
            MagCloudLink = ?, 
            magazine_date = ?, 
            magazine_category = ?
          WHERE idMagazines = ?
        `;
        const baseValues = [
          magazine_id,
          magazine_title,
          slug,
          magazine_description || '',
          magazine_tags || '',
          magazine_cover_image || '',
          magazine_link || '',
          MagCloudLink || '',
          formattedDate,
          magazine_category || 'General',
          id
        ];
        await pool.execute(baseQuery, baseValues);
        return NextResponse.json({ 
          ok: true, 
          message: 'Magazine updated (DB migration needed for full features).', 
          slug,
          needsMigration: true 
        });
      }
      throw updateErr;
    }

    return NextResponse.json({ ok: true, message: 'Magazine updated successfully.', slug });
  } catch (error: any) {
    console.error('PUT /api/admin/magazines/[id] error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE magazine
export async function DELETE(req: Request, { params }: { params: any }) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await pool.execute('DELETE FROM magazines WHERE idMagazines = ?', [id]);

    return NextResponse.json({ ok: true, message: 'Magazine deleted successfully.' });
  } catch (error: any) {
    console.error('DELETE /api/admin/magazines/[id] error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
