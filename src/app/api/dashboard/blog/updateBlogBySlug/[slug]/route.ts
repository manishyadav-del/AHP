import { NextResponse } from 'next/server';
import db from '../../../../../../lib/db';
import { uploadToS3 } from '@/utils/s3Utility';
import { ResultSetHeader } from 'mysql2';

interface UpdateBlogData {
  blogTitle: string | null;
  blogTag: string | null;
  blogCategory: string | null;
  blogDescription: string | null;
  blogContent: string | null;
  blogDate: string | null; // format: YYYY-MM-DD
  blogTime: string | null; // format: HH:mm (optional)
  blogSlug: string | null;
  image: string | null;
}

async function updateBlogBySlug(slug: string, data: UpdateBlogData): Promise<boolean | null> {
  try {
    const sql = `
      UPDATE blogs SET
        blog_title = ?,
        blog_tag = ?,
        blog_category_id = ?,
        blog_description = ?,
        blog_content = ?,
        blog_date = ?,
        blog_timestamp = ?,
        blog_slug = ?,
        blog_feature_image = ?
      WHERE blog_slug = ?
    `;

    let blogTimestamp: Date | null = null;
    if (data.blogDate && data.blogTime) {
      blogTimestamp = new Date(`${data.blogDate}T${data.blogTime}`);
    } else if (data.blogDate) {
      blogTimestamp = new Date(`${data.blogDate}T00:00:00`);
    }

    const params = [
      data.blogTitle,
      data.blogTag,
      data.blogCategory,
      data.blogDescription,
      data.blogContent,
      data.blogDate,
      blogTimestamp,
      data.blogSlug,
      data.image,
      slug,
    ];

    // ✅ Correct typing for UPDATE query
    const [result] = await db.query<ResultSetHeader>(sql, params);
    return result.affectedRows > 0;
  } catch (error) {
    console.error('Update failed:', error);
    return null;
  }
}

export async function PUT(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');

  if (!slug) {
    return NextResponse.json({ message: 'Missing slug parameter' }, { status: 400 });
  }

  try {
    const formData = await request.formData();

    const blogTitle = formData.get('blogTitle') as string | null;
    const blogTag = formData.get('blogTag') as string | null;
    const blogCategory = formData.get('blogCategory') as string | null;
    const blogDescription = formData.get('blogDescription') as string | null;
    const blogContent = formData.get('blogContent') as string | null;
    const blogDate = formData.get('blog_date') as string | null;
    const blogTime = formData.get('blog_time') as string | null;
    const blogSlug = formData.get('blog_slug') as string | null;
    const image = formData.get('blog_feature_image');
    const existingImageUrl = formData.get('existing_image_url') as string | null;

    let imageUrl = existingImageUrl;

    if (image instanceof File) {
      const buffer = await image.arrayBuffer();
      const ext = image.name.split('.').pop()?.toLowerCase();
      const allowedTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

      if (!ext || !allowedTypes.includes(ext)) {
        return NextResponse.json(
          { error: 'Invalid file type. Allowed types: jpg, jpeg, png, gif, webp' },
          { status: 400 }
        );
      }

      const uploadedImageUrl = await uploadToS3('blogs', {
        originalname: image.name,
        buffer: Buffer.from(buffer),
        mimetype: image.type,
      });

      imageUrl = uploadedImageUrl;
    }

    const updated = await updateBlogBySlug(slug, {
      blogTitle,
      blogTag,
      blogCategory,
      blogDescription,
      blogContent,
      blogDate,
      blogTime,
      blogSlug,
      image: imageUrl,
    });

    if (!updated) {
      return NextResponse.json({ message: 'Failed to update blog' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Blog updated successfully' });
  } catch (error) {
    console.error('Error in PUT handler:', error);
    return NextResponse.json(
      { message: 'Error updating blog', error: error instanceof Error ? error.message : error },
      { status: 500 }
    );
  }
}
