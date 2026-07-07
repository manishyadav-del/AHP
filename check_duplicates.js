const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const siteId = "cmr4ov7l60002uqkwt9s29udq";

  const [campaigns, templates, lists] = await Promise.all([
    prisma.emailCampaign.findMany({ where: { siteId }, select: { id: true, name: true } }),
    prisma.emailTemplate.findMany({ where: { siteId }, select: { id: true, name: true } }),
    prisma.subscriberList.findMany({ where: { siteId }, select: { id: true, name: true } }),
  ]);

  console.log("=== CAMPAIGNS ===", campaigns.length, "total");
  campaigns.forEach(c => console.log(" -", c.id, c.name));
  console.log("\n=== TEMPLATES ===", templates.length, "total");
  templates.forEach(t => console.log(" -", t.id, t.name));
  console.log("\n=== LISTS ===", lists.length, "total");
  lists.forEach(l => console.log(" -", l.id, l.name));
}

main().catch(console.error).finally(() => prisma.$disconnect());
