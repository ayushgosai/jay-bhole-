import { CalendarCheck } from "lucide-react";
import { getTodayAttendanceRoster } from "@/lib/services/attendance.service";
import { DailyAttendanceRoster } from "@/components/attendance/DailyAttendanceRoster";
import { formatDate } from "@/lib/utils/dates";

export default async function AttendancePage() {
  const roster = await getTodayAttendanceRoster();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-purple-600" />
            Driving Attendance Tracker
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Select date, day aur student ki daily driving attendance mark karein.
          </p>
        </div>
      </div>

      <DailyAttendanceRoster initialRoster={roster} />
    </div>
  );
}
