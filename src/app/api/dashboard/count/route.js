// import { NextResponse } from 'next/server'; // For Next.js API routes
// import db from '@/lib/db'; // Adjust according to your actual db location

// interface Count {
//   total_blogs: number;
//   total_magazines: number;
// }

// // Ensure db.query returns the correct type
// interface DbRow {
//   total_blogs?: number;
//   total_magazines?: number;
// }

// export async function GET(): Promise<NextResponse> {
//   try {
//     // Fetch total blogs
//     const [totalBlogs]: DbRow[] = await db.query(`
//       SELECT COUNT(*) AS total_blogs
//       FROM blogs
//       WHERE status = '1'
//     `);

//     // Fetch total magazines
//     const [totalMagazines]: DbRow[] = await db.query(`
//       SELECT COUNT(*) AS total_magazines
//       FROM magazines
//       WHERE status = '1'
//     `);

//     // Extract counts
//     const totalBlogsCount = totalBlogs?.total_blogs || 0;
//     const totalMagazinesCount = totalMagazines?.total_magazines || 0;

//     // Return the counts as JSON
//     const counts: Count = {
//       total_blogs: totalBlogsCount,
//       total_magazines: totalMagazinesCount,
//     };

//     return NextResponse.json(counts);
//   } catch (error: any) {
//     console.error('Error fetching counts:', error);
//     return NextResponse.json(
//       {
//         message: 'Failed to fetch counts',
//         error: error.message,
//       },
//       { status: 500 }
//     );
//   }
// }
