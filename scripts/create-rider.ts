import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

async function main() {
  const email = "rider@amaanskitchen.com";
  const password = "Rider@12345";

  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    console.log("User already exists:");
    console.log({
      email: existing.email,
      role: existing.role,
      isActive: existing.isActive,
    });
    return;
  }

  const hashedPassword = await bcrypt.hash(
    password,
    12
  );

  const rider = await prisma.user.create({
    data: {
      name: "Amaan Rider",
      email,
      phone: "9876543210",
      password: hashedPassword,
      role: "RIDER",
      isActive: true,
    },
  });

  console.log("Rider created successfully!");
  console.log({
    id: rider.id,
    name: rider.name,
    email: rider.email,
    role: rider.role,
  });
}

main()
  .catch((error) => {
    console.error("Failed to create rider:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });