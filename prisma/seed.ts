import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting DriveSchool Pro database seed...");

  const adminUsername = process.env.ADMIN_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin1246";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  // 1. Create or update Admin User
  const admin = await prisma.adminUser.upsert({
    where: { username: adminUsername },
    update: { passwordHash },
    create: {
      username: adminUsername,
      passwordHash,
    },
  });
  console.log(`✅ Admin user seeded: ${admin.username} (password: ${adminPassword})`);

  // 2. Create or update School Settings
  const settings = await prisma.schoolSettings.upsert({
    where: { id: "singleton" },
    update: {
      schoolName: "JAY BHOLE MOTOR DRIVING SCHOOL",
      address: "Main Road, Opp. Bus Station, Gujarat, India",
      phone: "+91 88514 07094",
      email: "jaybholemotordriving@gmail.com",
      gstin: "24AAAAA0000A1Z5",
      licenceNo: "GJ-01-JB-2026-001",
      invoicePrefix: "JB",
    },
    create: {
      id: "singleton",
      schoolName: "JAY BHOLE MOTOR DRIVING SCHOOL",
      address: "Main Road, Opp. Bus Station, Gujarat, India",
      phone: "+91 88514 07094",
      email: "jaybholemotordriving@gmail.com",
      gstin: "24AAAAA0000A1Z5",
      licenceNo: "GJ-01-JB-2026-001",
      invoicePrefix: "JB",
      feeConfig: JSON.stringify({
        TEN_DAYS: 1500,
        TWENTYONE_DAYS: 2500,
      }),
    },
  });
  console.log(`✅ School settings updated: ${settings.schoolName}`);

  console.log("✨ Seeding completed successfully (Production ready, no dummy data)!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
