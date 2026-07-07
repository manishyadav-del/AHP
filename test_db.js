const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
async function main() {
  console.log("Testing Prisma DB Connection...");
  const users = await prisma.user.findMany({ take: 1 });
  console.log("Connection successful! Users in DB:", users.length);
}
main().catch(console.error).finally(() => prisma.$disconnect());
