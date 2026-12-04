import Link from "next/link";
import { ChevronLeft, UserPlus } from "lucide-react";
import { getSchoolSettings } from "@/lib/services/settings.service";
import { StudentForm } from "@/components/students/StudentForm";

export default async function NewStudentPage() {
  const settings = await getSchoolSettings();

  return (
    <div className="space-y-6">
      {/* Header & Back link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/students"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 mb-2 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Students
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <UserPlus className="w-6 h-6 text-blue-600" />
            Register New Student
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Admit a student, configure driving course schedule, and record advance installment.
          </p>
        </div>
      </div>

      {/* Form with sticky summary */}
      <StudentForm
        feeConfig={{
          TEN_DAYS: settings.feeTenDays,
          TWENTYONE_DAYS: settings.feeTwentyOneDays,
        }}
      />
    </div>
  );
}
