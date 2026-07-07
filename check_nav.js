const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const SITE_ID = "cmr4ov7l60002uqkwt9s29udq";

async function main() {
  // Try to get navigation menus and their items
  try {
    const navMenus = await prisma.navigation.findMany({
      where: { siteId: SITE_ID },
      include: { items: { orderBy: { order: "asc" } } }
    });
    console.log("Navigation menus:", JSON.stringify(navMenus, null, 2));
  } catch(e) {
    console.log("Error loading navigation:", e.message);
    
    // Try global settings header navLinks instead
    const settings = await prisma.globalSettings.findFirst({ where: { siteId: SITE_ID } });
    if (settings) {
      const s = typeof settings.settings === 'string' ? JSON.parse(settings.settings) : settings.settings;
      console.log("Header navLinks:", JSON.stringify(s?.header?.navLinks, null, 2));
    }
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());
