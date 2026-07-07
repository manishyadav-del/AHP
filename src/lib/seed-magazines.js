const mysql = require('mysql2/promise');

async function seed() {
  console.log('🌱 Seeding magazines...');

  // Parse connection details from DATABASE_URL
  const dbUrl = process.env.DATABASE_URL || 'mysql://root:@127.0.0.1:3306/authentication_db';
  const urlStr = dbUrl.replace(/\"/g, '');
  const parsed = new URL(urlStr);
  
  const pool = mysql.createPool({
    host: parsed.hostname,
    user: parsed.username,
    password: parsed.password,
    database: parsed.pathname.replace(/^\//, ''),
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
  });

  const magazines = [
    {
      magazine_id: 'mag_001',
      magazine_title: 'Youthful Vitality & Longevity Guide',
      magazine_slug: 'youthful-vitality-longevity-guide',
      magazine_description: 'Discover simple daily habits, preventative medicine insights, and scientifically proven diet adjustments to live a longer, healthier life.',
      magazine_tags: 'Longevity, Preventative Medicine, Nutrition',
      magazine_cover_image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
      magazine_link: 'https://www.magcloud.com',
      MagCloudLink: 'https://www.magcloud.com',
      magazine_date: '2026-06-01 00:00:00',
      magazine_category: 'Wellness',
    },
    {
      magazine_id: 'mag_002',
      magazine_title: 'Mind & Body Harmony',
      magazine_slug: 'mind-body-harmony',
      magazine_description: 'Exploring the neurological link between mental clarity and physical fitness. Inside: guided mindfulness routines and stress management guides.',
      magazine_tags: 'Mindfulness, Mental Wellness, Yoga',
      magazine_cover_image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
      magazine_link: 'https://www.magcloud.com',
      MagCloudLink: 'https://www.magcloud.com',
      magazine_date: '2026-05-01 00:00:00',
      magazine_category: 'Mental Health',
    },
    {
      magazine_id: 'mag_003',
      magazine_title: 'Heart Health Essentials',
      magazine_slug: 'heart-health-essentials',
      magazine_description: 'Expert cardiology advice, heart-healthy recipes, and standard cardio conditioning routines designed by certified physical therapists.',
      magazine_tags: 'Cardio, Heart Care, Fitness',
      magazine_cover_image: 'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=800&q=80',
      magazine_link: 'https://www.magcloud.com',
      MagCloudLink: 'https://www.magcloud.com',
      magazine_date: '2026-04-01 00:00:00',
      magazine_category: 'Cardiology',
    }
  ];

  try {
    // Clear existing
    console.log('🧹 Clearing old magazines data...');
    await pool.query('DELETE FROM magazines');

    const query = `
      INSERT INTO magazines 
        (magazine_id, magazine_title, magazine_slug, magazine_description, magazine_tags, magazine_cover_image, magazine_link, MagCloudLink, magazine_date, magazine_category)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    for (const mag of magazines) {
      console.log(`Inserting: ${mag.magazine_title}`);
      await pool.execute(query, [
        mag.magazine_id,
        mag.magazine_title,
        mag.magazine_slug,
        mag.magazine_description,
        mag.magazine_tags,
        mag.magazine_cover_image,
        mag.magazine_link,
        mag.MagCloudLink,
        mag.magazine_date,
        mag.magazine_category
      ]);
    }
    console.log('✅ Magazines seeded successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await pool.end();
  }
}

seed();
