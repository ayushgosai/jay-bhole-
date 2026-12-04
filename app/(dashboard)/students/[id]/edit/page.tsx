import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Edit3 } from "lucide-react";
import { getStudentById } from "@/lib/services/student.service";
import { UpdateStudentWithAttendance } from "@/components/students/UpdateStudentWithAttendance";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditStudentPage({ params }: PageProps) {
  const { id } = await params;
  const student = await getStudentById(id);

  if (!student) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href={`/students/${student.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 mb-2 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Student Profile
        </Link>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Edit3 className="w-6 h-6 text-amber-500" />
          Update {student.fullName}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Modify course schedule, add second installments, and mark daily driving attendance.
        </p>
      </div>

      {/* Editor Client Component */}
      <UpdateStudentWithAttendance initialStudent={student as any} />
    </div>
  );
}
