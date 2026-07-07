const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const SITE_ID = "cmr4ov7l60002uqkwt9s29udq";

async function main() {
  const settings = await prisma.globalSettings.findFirst({ where: { siteId: SITE_ID } });
  if (settings) {
    console.log("=== HEADER ===");
    console.log(JSON.stringify(settings.header, null, 2));
    console.log("=== FOOTER ===");
    console.log(JSON.stringify(settings.footer, null, 2));
  } else {
    console.log("No settings found");
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());
