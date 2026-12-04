import { Settings } from "lucide-react";
import { getSchoolSettings } from "@/lib/services/settings.service";
import { getSession } from "@/lib/auth/session";
import { SettingsForm } from "@/components/settings/SettingsForm";

export default async function SettingsPage() {
  const settings = await getSchoolSettings();
  const session = await getSession();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-slate-600 dark:text-slate-400" />
          School Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Configure academy profile, course fees, admin credentials, and data backups.
        </p>
      </div>

      <SettingsForm
        initialSettings={{
          schoolName: settings.schoolName,
          address: settings.address,
          phone: settings.phone,
          email: settings.email,
          gstin: settings.gstin,
          licenceNo: settings.licenceNo,
          invoicePrefix: settings.invoicePrefix,
          feeTenDays: settings.feeTenDays,
          feeTwentyOneDays: settings.feeTwentyOneDays,
        }}
        adminUsername={session?.username || "admin"}
      />
    </div>
  );
}
