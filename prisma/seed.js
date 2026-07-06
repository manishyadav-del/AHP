require("dotenv/config");

const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

const siteId =
  process.env.SITE_ID ||
  process.env.NEXT_PUBLIC_SITE_ID ||
  process.env.GLOBAL_BACKEND_WEBSITE_ID ||
  "cmr4ov7l60002uqkwt9s29udq";

const siteDomain = process.env.GLOBAL_BACKEND_DOMAIN || "default.local";

const hardcodedPages = [
  { title: "Home", slug: "/", sourceRoute: "/" },
  { title: "About Us", slug: "about-us", sourceRoute: "/about-us" },
  { title: "Contact", slug: "contact", sourceRoute: "/contact" },
  { title: "Blogs", slug: "blogs", sourceRoute: "/blogs" },
  { title: "Privacy Policy", slug: "privacy-policy", sourceRoute: "/privacy-policy" },
  { title: "Terms & Conditions", slug: "terms-and-conditions", sourceRoute: "/terms-and-conditions" },
  { title: "Services", slug: "services", sourceRoute: "/services" },
];

async function main() {
  console.log("Seeding database...");

  const site = await prisma.site.upsert({
    where: { id: siteId },
    update: {
      name: "A Health Place",
      domain: siteDomain,
      isActive: true,
    },
    create: {
      id: siteId,
      name: "A Health Place",
      domain: siteDomain,
      isActive: true,
    },
  });

  const hashedPassword = await bcrypt.hash("Admin@123", 12);

  const user = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { isActive: true },
    create: {
      email: "admin@example.com",
      passwordHash: hashedPassword,
      globalRole: "SUPERADMIN",
      isActive: true,
    },
  });

  await prisma.siteUser.upsert({
    where: {
      siteId_userId: {
        siteId: site.id,
        userId: user.id,
      },
    },
    update: { role: "ADMIN" },
    create: {
      siteId: site.id,
      userId: user.id,
      role: "ADMIN",
    },
  });

  await prisma.globalSettings.upsert({
    where: { siteId: site.id },
    update: {},
    create: {
      siteId: site.id,
      header: {},
      footer: {},
      analytics: {},
      scripts: {},
      contactDetails: {},
      websiteSettings: {},
      emailSettings: {},
      securityControls: {},
      compliance: {},
      notifications: {},
      ctaConfig: {},
      performanceConfig: {},
      devTools: {},
      deploymentNotes: {},
      navigation: {},
    },
  });

  const publishedAt = new Date();
  for (const page of hardcodedPages) {
    await prisma.page.upsert({
      where: {
        siteId_slug: {
          siteId: site.id,
          slug: page.slug,
        },
      },
      update: {
        title: page.title,
        status: "PUBLISHED",
        publishedAt,
        isHardcoded: true,
        isDiscovered: true,
        isManagedBySync: true,
        sourceRoute: page.sourceRoute,
      },
      create: {
        siteId: site.id,
        title: page.title,
        slug: page.slug,
        status: "PUBLISHED",
        publishedAt,
        isHardcoded: true,
        isDiscovered: true,
        isManagedBySync: true,
        sourceRoute: page.sourceRoute,
      },
    });
  }

  console.log("Default site ready:", site.id);
  console.log("Global settings ready");
  console.log(`Hardcoded pages ready: ${hardcodedPages.length}`);
  console.log("Super admin ready: admin@example.com / Admin@123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
