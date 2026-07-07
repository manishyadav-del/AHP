const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const SITE_ID = "cmr4ov7l60002uqkwt9s29udq";

async function main() {
  const settings = await prisma.globalSettings.findFirst({ where: { siteId: SITE_ID } });
  if (!settings) {
    console.log("No global settings found to update.");
    return;
  }

  const footer = typeof settings.footer === 'string' ? JSON.parse(settings.footer) : settings.footer;
  if (footer && Array.isArray(footer.columns)) {
    footer.columns = footer.columns.map(col => {
      if (col.type === 'links' && Array.isArray(col.links)) {
        col.links = col.links.map(link => {
          if (link.url === '/services' || link.label === 'Services') {
            return {
              url: '/publication',
              label: 'Publications'
            };
          }
          return link;
        });
      }
      return col;
    });

    await prisma.globalSettings.update({
      where: { id: settings.id },
      data: { footer }
    });
    console.log("Footer configuration updated in DB successfully!");
  } else {
    console.log("Footer has no columns or is empty.");
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
