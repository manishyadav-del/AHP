import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

/* ─── DB pool pointing at global_database ──────────────────────────── */
let _pool: mysql.Pool | null = null;
function getPool(): mysql.Pool {
  if (!_pool) {
    _pool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'global_database',          // ← global CMS database
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
  return _pool;
}

function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}
function err(msg: string, status = 500) {
  return NextResponse.json({ error: msg }, { status });
}

/* ────────────────────────── GET — list services ───────────────────── */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const visibleOnly = searchParams.get('visibleOnly') !== 'false'; // default true
    const limit = parseInt(searchParams.get('limit') || '200', 10);

    const pool = getPool();
    const whereClause = visibleOnly ? 'WHERE isVisible = 1' : '';
    const [rows] = await pool.query(
      `SELECT id, title, description, image, ctaText, ctaLink, sortOrder, isVisible, projectId
       FROM service
       ${whereClause}
       ORDER BY sortOrder ASC, createdAt DESC
       LIMIT ?`,
      [limit]
    ) as [mysql.RowDataPacket[], unknown];

    return ok({ services: rows });
  } catch (e: unknown) {
    console.error('[Services API] GET error:', e);
    return err('Failed to load services');
  }
}

/* ──────────────────────── POST — create service ───────────────────── */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, description = '', image = '', ctaText = '', ctaLink = '', sortOrder = 0, isVisible = true } = body;

    if (!title?.trim()) return err('Title is required', 400);

    const pool = getPool();

    // Get first project ID from global_database
    const [projects] = await pool.query(
      'SELECT id FROM project LIMIT 1'
    ) as [mysql.RowDataPacket[], unknown];

    const projectId = (projects as mysql.RowDataPacket[])[0]?.id;
    if (!projectId) return err('No project found in global_database', 500);

    const id = `svc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const now = new Date();

    await pool.query(
      `INSERT INTO service (id, projectId, title, description, image, ctaText, ctaLink, sortOrder, isVisible, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, projectId, title.trim(), description, image, ctaText, ctaLink, sortOrder, isVisible ? 1 : 0, now, now]
    );

    const [rows] = await pool.query('SELECT * FROM service WHERE id = ?', [id]) as [mysql.RowDataPacket[], unknown];
    return ok({ service: (rows as mysql.RowDataPacket[])[0] }, 201);
  } catch (e: unknown) {
    console.error('[Services API] POST error:', e);
    return err('Failed to create service');
  }
}

/* ──────────────────────── PUT — update service ─────────────────────── */
export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return err('Service ID required', 400);

    const body = await req.json();
    const { title, description, image, ctaText, ctaLink, sortOrder, isVisible } = body;

    if (title !== undefined && !title?.trim()) return err('Title cannot be empty', 400);

    const pool = getPool();
    const fields: string[] = [];
    const values: unknown[] = [];

    if (title !== undefined)       { fields.push('title = ?');       values.push(title.trim()); }
    if (description !== undefined) { fields.push('description = ?'); values.push(description); }
    if (image !== undefined)       { fields.push('image = ?');       values.push(image); }
    if (ctaText !== undefined)     { fields.push('ctaText = ?');     values.push(ctaText); }
    if (ctaLink !== undefined)     { fields.push('ctaLink = ?');     values.push(ctaLink); }
    if (sortOrder !== undefined)   { fields.push('sortOrder = ?');   values.push(sortOrder); }
    if (isVisible !== undefined)   { fields.push('isVisible = ?');   values.push(isVisible ? 1 : 0); }

    if (fields.length === 0) return err('No fields to update', 400);
    fields.push('updatedAt = ?');
    values.push(new Date());
    values.push(id);

    await pool.query(`UPDATE service SET ${fields.join(', ')} WHERE id = ?`, values);

    const [rows] = await pool.query('SELECT * FROM service WHERE id = ?', [id]) as [mysql.RowDataPacket[], unknown];
    if (!(rows as mysql.RowDataPacket[]).length) return err('Service not found', 404);

    return ok({ service: (rows as mysql.RowDataPacket[])[0] });
  } catch (e: unknown) {
    console.error('[Services API] PUT error:', e);
    return err('Failed to update service');
  }
}

/* ─────────────────────── DELETE — remove service ──────────────────── */
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return err('Service ID required', 400);

    const pool = getPool();
    await pool.query('DELETE FROM service WHERE id = ?', [id]);

    return ok({ success: true });
  } catch (e: unknown) {
    console.error('[Services API] DELETE error:', e);
    return err('Failed to delete service');
  }
}
