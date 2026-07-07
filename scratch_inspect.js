const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const sites = await prisma.site.findMany();
  console.log('Sites in DB:');
  sites.forEach(s => console.log(' - ID:', s.id, '| Name:', s.name, '| Domain:', s.domain));
  
  const settings = await prisma.globalSettings.findMany();
  console.log('GlobalSettings in DB:');
  settings.forEach(set => {
    console.log(' - SiteID:', set.siteId);
    console.log('   ctaConfig exists:', !!set.ctaConfig);
    console.log('   ctaConfig:', JSON.stringify(set.ctaConfig));
  });
  await prisma.$disconnect();
}
run();
