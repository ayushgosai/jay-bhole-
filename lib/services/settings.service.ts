import { prisma } from "@/lib/prisma";
import { SchoolSettingsInput } from "@/lib/validations/settings.schema";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

export async function getSchoolSettings() {
  let settings = await prisma.schoolSettings.findUnique({
    where: { id: "singleton" },
  });

  if (!settings) {
    settings = await prisma.schoolSettings.create({
      data: {
        id: "singleton",
        schoolName: "JAY BHOLE MOTOR DRIVING SCHOOL",
        address: "Main Road, Opp. Bus Station, Gujarat, India",
        phone: "+91 88514 07094",
        email: "jaybholemotordriving@gmail.com",
        gstin: "24AAAAA0000A1Z5",
        licenceNo: "GJ-01-JB-2026-001",
        invoicePrefix: "JB",
        feeConfig: JSON.stringify({ TEN_DAYS: 1500, TWENTYONE_DAYS: 2500 }),
      },
    });
  }

  let feeConfig = { TEN_DAYS: 1500, TWENTYONE_DAYS: 2500 };
  try {
    feeConfig = JSON.parse(settings.feeConfig);
  } catch {}

  return {
    ...settings,
    feeTenDays: feeConfig.TEN_DAYS || 1500,
    feeTwentyOneDays: feeConfig.TWENTYONE_DAYS || 2500,
  };
}

export async function updateSchoolSettings(data: SchoolSettingsInput) {
  const feeConfigObj = {
    TEN_DAYS: data.feeTenDays,
    TWENTYONE_DAYS: data.feeTwentyOneDays,
  };

  return prisma.schoolSettings.upsert({
    where: { id: "singleton" },
    update: {
      schoolName: data.schoolName.trim(),
      address: data.address.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() || null,
      gstin: data.gstin?.trim() || null,
      licenceNo: data.licenceNo?.trim() || null,
      invoicePrefix: data.invoicePrefix.trim(),
      feeConfig: JSON.stringify(feeConfigObj),
    },
    create: {
      id: "singleton",
      schoolName: data.schoolName.trim(),
      address: data.address.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() || null,
      gstin: data.gstin?.trim() || null,
      licenceNo: data.licenceNo?.trim() || null,
      invoicePrefix: data.invoicePrefix.trim(),
      feeConfig: JSON.stringify(feeConfigObj),
    },
  });
}

export async function changeAdminPassword(
  username: string,
  currentPassword: string,
  newPassword: string
) {
  const user = await prisma.adminUser.findUnique({
    where: { username },
  });

  if (!user) {
    throw new Error("Admin user not found");
  }

  const isValid = await verifyPassword(currentPassword, user.passwordHash);
  if (!isValid) {
    throw new Error("Current password is incorrect");
  }

  const newHash = await hashPassword(newPassword);

  return prisma.adminUser.update({
    where: { username },
    data: { passwordHash: newHash },
  });
}

export async function exportAllDatabaseData() {
  const students = await prisma.student.findMany({
    include: {
      payments: true,
      attendance: true,
      invoices: true,
    },
  });

  const settings = await prisma.schoolSettings.findUnique({
    where: { id: "singleton" },
  });

  return {
    exportedAt: new Date().toISOString(),
    totalStudents: students.length,
    settings,
    students,
  };
}
