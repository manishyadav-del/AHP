const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
async function main() {
  const blogs = await prisma.post.findMany({});
  console.log("Blogs in DB count:", blogs.length);
  console.log("Blogs details:", blogs.map(b => ({ id: b.id, title: b.title, slug: b.slug, status: b.status })));
}
main().catch(console.error).finally(() => prisma.$disconnect());
