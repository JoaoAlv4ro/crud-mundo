import { prisma } from "./index";
import bcrypt from "bcryptjs";

async function main() {
  const email = "admin@email.com";

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Admin já existe, pulando seed.");
    return;
  }

  await prisma.user.create({
    data: {
      name: "Admin",
      email,
      password: await bcrypt.hash("123456", 10),
      role: "ADMIN",
    },
  });

  console.log("Admin criado: admin@email.com / 123456");
}

main().finally(() => prisma.$disconnect());
