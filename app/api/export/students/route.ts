import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getStudents } from "@/lib/services/student.service";
import { formatDate } from "@/lib/utils/dates";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const students = await getStudents();

  const headers = [
    "ID",
    "Full Name",
    "Mobile",
    "Course",
    "Start Date",
    "End Date",
    "Time Slot",
    "Total Fee (INR)",
    "Total Paid (INR)",
    "Balance (INR)",
    "Attendance (Attended/Total)",
    "Payment Status",
    "Student Status",
    "Registered On",
  ];

  const rows = students.map((s) => {
    const paid = s.payments.reduce((sum: number, p: any) => sum + p.amount, 0);
    const balance = Math.max(0, s.totalFee - paid);
    const totalDays = s.courseDays === "TWENTYONE_DAYS" ? 21 : 10;
    const attended = s.attendance.filter(
      (a: any) => a.status === "PRESENT" || a.status === "HOLIDAY"
    ).length;

    return [
      s.id,
      `"${s.fullName}"`,
      s.mobile,
      s.courseDays === "TWENTYONE_DAYS" ? "21 Days" : "10 Days",
      formatDate(s.startDate),
      formatDate(s.endDate),
      s.timeSlot,
      s.totalFee,
      paid,
      balance,
      `${attended}/${totalDays}`,
      balance === 0 ? "PAID" : "PARTIAL",
      s.status,
      formatDate(s.createdAt),
    ].join(",");
  });

  const csvContent = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="DriveSchool_Students_${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
