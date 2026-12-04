import Link from "next/link";
import { UserPlus, Users } from "lucide-react";
import { getStudents } from "@/lib/services/student.service";
import { StudentTable } from "@/components/students/StudentTable";

export default async function StudentsPage() {
  const students = await getStudents();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            Students Directory
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage student admissions, verify payment balances, and view attendance progress.
          </p>
        </div>

        <Link
          href="/students/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm shadow-md shadow-blue-600/30 transition-all cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register New Student</span>
        </Link>
      </div>

      {/* Table Component */}
      <StudentTable students={students as any} />
    </div>
  );
}
