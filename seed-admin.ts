import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "./lib/prisma";

async function main() {
  const password = await bcrypt.hash("Admin@12345", 12);

  const admin = await prisma.user.upsert({
    where: {
      email: "admin@amaanskitchen.com",
    },
    update: {
      password,
      role: "ADMIN",
      isActive: true,
    },
    create: {
      name: "Restaurant Admin",
      email: "admin@amaanskitchen.com",
      password,
      role: "ADMIN",
      isActive: true,
    },
  });

  console.log("Admin created:");
  console.log(admin.email);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });