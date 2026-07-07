import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAuth } from '@/lib/requireAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const results: string[] = [];

    // List of columns to add if they don't exist
    const alterations = [
      { col: 'status', def: "VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED'" },
      { col: 'seo_title', def: 'TEXT NULL' },
      { col: 'seo_description', def: 'TEXT NULL' },
      { col: 'canonical_url', def: 'TEXT NULL' },
      { col: 'og_image', def: 'TEXT NULL' },
      { col: 'magazine_slug', def: 'VARCHAR(255) NULL' },
      { col: 'pdf_url', def: 'TEXT NULL' },
      { col: 'featured_articles', def: 'TEXT NULL' },
    ];

    for (const { col, def } of alterations) {
      try {
        // Check if column already exists
        const [cols]: any = await pool.query(
          `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
           WHERE TABLE_SCHEMA = DATABASE() 
           AND TABLE_NAME = 'magazines' 
           AND COLUMN_NAME = ?`,
          [col]
        );

        if (cols.length === 0) {
          await pool.execute(`ALTER TABLE magazines ADD COLUMN \`${col}\` ${def}`);
          results.push(`Added column: ${col}`);
        } else {
          results.push(`Column already exists: ${col}`);
        }
      } catch (colErr: any) {
        results.push(`Error adding column ${col}: ${colErr.message}`);
      }
    }

    return NextResponse.json({ ok: true, results });
  } catch (error: any) {
    console.error('Magazine DB setup error:', error);
    return NextResponse.json({ error: error.message || 'Setup failed' }, { status: 500 });
  }
}
