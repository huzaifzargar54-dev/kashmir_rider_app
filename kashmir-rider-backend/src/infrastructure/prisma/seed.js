import prisma from "./client.js";
import bcrypt from "bcrypt";

async function main() {
  console.log("🌱 Starting database seeding...");

  // 1. Define your secure master credentials
  const adminEmail = "chinarcabs26@gmail.com";
  const adminPhone = "+917006384992";
  const rawPassword = "Huz@ifChin@rC@bs26"; // You will use this to log in

  // 2. Hash the password exactly like your auth service does
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  // 3. Upsert the Admin User
  // (Upsert means it will create it if it doesn't exist, or update it if it does)
  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      phone_number: adminPhone,
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  console.log("✅ Master Admin created successfully!");
  console.log(`📧 Email: ${superAdmin.email}`);
  console.log(`🔑 Password: ${rawPassword}`);
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
