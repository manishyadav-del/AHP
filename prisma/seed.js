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
  { title: "Cookie Policy", slug: "cookie-policy", sourceRoute: "/cookie-policy" },
  { title: "Disclaimer", slug: "disclaimer", sourceRoute: "/disclaimer" },
  { title: "FAQs", slug: "faqs", sourceRoute: "/faqs" },
  { title: "Refund Policy", slug: "refund-policy", sourceRoute: "/refund-policy" },
  { title: "Testimonials", slug: "testimonials", sourceRoute: "/testimonials" },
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

  // Seed Mock Leads
  const leadCount = await prisma.lead.count();
  if (leadCount === 0) {
    console.log("Seeding mock leads...");
    const mockLeads = [
      { name: "Alice Johnson", email: "alice@example.com", phone: "+1-555-0101", serviceInterest: "Primary Care & Consultations", status: "won", createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      { name: "Bob Smith", email: "bob@example.com", phone: "+1-555-0102", serviceInterest: "Mental Health & Counseling", status: "new", createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
      { name: "Charlie Brown", email: "charlie@example.com", phone: "+1-555-0103", serviceInterest: "Nutrition & Diet Plan Advice", status: "converted", createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      { name: "Diana Prince", email: "diana@example.com", phone: "+1-555-0104", serviceInterest: "Cardiology & Heart Diagnostics", status: "contacted", createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
      { name: "Ethan Hunt", email: "ethan@example.com", phone: "+1-555-0105", serviceInterest: "Primary Care & Consultations", status: "lost", createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) }
    ];
    for (const lead of mockLeads) {
      await prisma.lead.create({ data: { siteId: site.id, ...lead } });
    }
  }

  // Seed Mock Subscribers
  const subscriberCount = await prisma.subscriber.count();
  if (subscriberCount === 0) {
    console.log("Seeding mock subscribers...");
    const mockSubscribers = [
      { name: "John Doe", email: "john@example.com", status: "active", createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
      { name: "Jane Miller", email: "jane@example.com", status: "active", createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      { name: "Sam Wilson", email: "sam@example.com", status: "active", createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000) },
      { name: "Mary Watson", email: "mary@example.com", status: "active", createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000) },
      { name: "Peter Parker", email: "peter@example.com", status: "active", createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000) }
    ];
    for (const sub of mockSubscribers) {
      await prisma.subscriber.create({ data: { siteId: site.id, ...sub } });
    }
  }

  // Seed Mock Visitor Logs (Daily traffic for the last 30 days)
  const logCount = await prisma.visitorLog.count();
  if (logCount === 0) {
    console.log("Seeding mock visitor logs...");
    for (let i = 29; i >= 0; i--) {
      const logDate = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const pageViewsCount = Math.floor(Math.random() * 50) + 10; // 10 to 60 views per day
      for (let j = 0; j < pageViewsCount; j++) {
        await prisma.visitorLog.create({
          data: {
            siteId: site.id,
            visitorId: `visitor_${Math.floor(Math.random() * 10) + 1}`,
            pageViewed: j % 3 === 0 ? "/" : (j % 3 === 1 ? "/blogs" : "/contact"),
            duration: Math.floor(Math.random() * 180) + 10,
            location: j % 2 === 0 ? "US" : "IN",
            deviceInfo: j % 3 === 0 ? "Desktop" : "Mobile",
            trafficSource: j % 4 === 0 ? "Google" : "Direct",
            createdAt: logDate
          }
        });
      }
    }
  }

  // Seed Mock Email Templates
  const welcomeExists = await prisma.emailTemplate.findFirst({ where: { name: "Welcome Newsletter Template" } });
  if (!welcomeExists) {
    console.log("Seeding mock email templates...");
    const welcomeHtml = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
    .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px border-slate-100; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
    .header { background-color: #0d9488; color: #ffffff; padding: 30px; text-align: center; }
    .content { padding: 30px; color: #334155; line-height: 1.6; }
    .footer { background-color: #f1f5f9; padding: 20px; text-align: center; color: #64748b; font-size: 12px; }
    .button { display: inline-block; padding: 12px 24px; background-color: #0d9488; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 15px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Welcome to A Health Place</h2>
    </div>
    <div class="content">
      <p>Hello there,</p>
      <p>Thank you for subscribing to our wellness updates! We are thrilled to have you as part of our health community.</p>
      <p>Every week, our certified medical professionals share verified health guides, nutritional recipes, and preventative cardiology screenings tips directly to your inbox.</p>
      <center><a href="http://localhost:3001" class="button">Visit Our Wellness Hub</a></center>
    </div>
    <div class="footer">
      <p>© 2026 A Health Place. All rights reserved.</p>
      <p>You received this email because you subscribed on our site.</p>
    </div>
  </div>
</body>
</html>
    `.trim();

    const promotionHtml = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
    .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px border-slate-100; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
    .header { background-color: #0ea5e9; color: #ffffff; padding: 30px; text-align: center; }
    .content { padding: 30px; color: #334155; line-height: 1.6; }
    .footer { background-color: #f1f5f9; padding: 20px; text-align: center; color: #64748b; font-size: 12px; }
    .button { display: inline-block; padding: 12px 24px; background-color: #0ea5e9; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 15px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Virtual Consultations & Telehealth</h2>
    </div>
    <div class="content">
      <p>Dear Patient,</p>
      <p>Taking care of your health has never been easier. We are proud to announce that licensed telehealth services are now fully integrated at A Health Place.</p>
      <p>Book online appointments with certified practitioners for primary care checkups, diet advising, and mental health counseling sessions from the comfort of your home.</p>
      <center><a href="http://localhost:3001/services" class="button">Book Appointment Online</a></center>
    </div>
    <div class="footer">
      <p>© 2026 A Health Place. All rights reserved.</p>
      <p>To stop receiving notifications, please unsubscribe.</p>
    </div>
  </div>
</body>
</html>
    `.trim();

    await prisma.emailTemplate.create({
      data: {
        siteId: site.id,
        name: "Welcome Newsletter Template",
        subject: "Welcome to A Health Place!",
        htmlContent: welcomeHtml,
      }
    });

    await prisma.emailTemplate.create({
      data: {
        siteId: site.id,
        name: "Telehealth Consultation Promotion",
        subject: "Protecting Your Health - Virtual Consultations Now Available",
        htmlContent: promotionHtml,
      }
    });
  }

  // Seed Mock Cookie Consent Logs
  const consentCount = await prisma.cookieConsentLog.count();
  if (consentCount < 5) {
    console.log("Seeding mock cookie consent logs...");
    const sampleDomains = ["localhost", "ahealthplace.com", "staging.ahealthplace.com"];
    for (let i = 0; i < 15; i++) {
      await prisma.cookieConsentLog.create({
        data: {
          siteId: site.id,
          visitorId: sampleDomains[i % sampleDomains.length],
          accepted: i % 5 !== 0, // 80% acceptance rate
          analytics: i % 5 !== 0,
          marketing: i % 4 !== 0,
          ipHash: `hash_ip_${Math.floor(Math.random() * 1000)}`,
          createdAt: new Date(Date.now() - (i * 12 * 60 * 60 * 1000)), // spaced over last week
        }
      });
    }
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
