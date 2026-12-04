"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Save,
  KeyRound,
  Download,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  Lock,
  Settings,
} from "lucide-react";
import { updateSettingsAction, changePasswordAction, exportDatabaseAction } from "@/lib/actions/settings";

interface SettingsFormProps {
  initialSettings: {
    schoolName: string;
    address: string;
    phone: string;
    email?: string | null;
    gstin?: string | null;
    licenceNo?: string | null;
    invoicePrefix: string;
    feeTenDays: number;
    feeTwentyOneDays: number;
  };
  adminUsername: string;
}

export function SettingsForm({ initialSettings, adminUsername }: SettingsFormProps) {
  const router = useRouter();

  // School Profile state
  const [schoolName, setSchoolName] = useState(initialSettings.schoolName);
  const [address, setAddress] = useState(initialSettings.address);
  const [phone, setPhone] = useState(initialSettings.phone);
  const [email, setEmail] = useState(initialSettings.email || "");
  const [gstin, setGstin] = useState(initialSettings.gstin || "");
  const [licenceNo, setLicenceNo] = useState(initialSettings.licenceNo || "");
  const [invoicePrefix, setInvoicePrefix] = useState(initialSettings.invoicePrefix);
  const [feeTenDays, setFeeTenDays] = useState(initialSettings.feeTenDays);
  const [feeTwentyOneDays, setFeeTwentyOneDays] = useState(initialSettings.feeTwentyOneDays);

  // Password state
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);

  // Feedback
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);

  const [isSavingSettings, startSaveSettingsTransition] = useTransition();
  const [isSavingPw, startSavePwTransition] = useTransition();
  const [isExporting, startExportTransition] = useTransition();

  const handleSaveSettings = () => {
    setSettingsError(null);
    setSettingsSuccess(null);
    startSaveSettingsTransition(async () => {
      const res = await updateSettingsAction({
        schoolName,
        address,
        phone,
        email: email || "",
        gstin: gstin || "",
        licenceNo: licenceNo || "",
        invoicePrefix,
        feeTenDays,
        feeTwentyOneDays,
      });
      if (!res.ok) {
        setSettingsError(res.error || "Failed to save settings.");
      } else {
        setSettingsSuccess("School settings updated successfully!");
        router.refresh();
      }
    });
  };

  const handleChangePassword = () => {
    setPwError(null);
    setPwSuccess(null);
    if (newPw !== confirmPw) {
      setPwError("New passwords do not match.");
      return;
    }
    if (newPw.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }
    startSavePwTransition(async () => {
      const res = await changePasswordAction({
        currentPassword: currentPw,
        newPassword: newPw,
        confirmPassword: confirmPw,
      });
      if (!res.ok) {
        setPwError(res.error || "Failed to change password.");
      } else {
        setPwSuccess("Password changed successfully! Use your new password on next login.");
        setCurrentPw("");
        setNewPw("");
        setConfirmPw("");
      }
    });
  };

  const handleExport = () => {
    startExportTransition(async () => {
      const res = await exportDatabaseAction();
      if (res.ok && res.data) {
        const json = JSON.stringify(res.data, null, 2);
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `DriveSchool_Backup_${new Date().toISOString().split("T")[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
    });
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* SECTION 1: School Profile */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                School Profile & Invoice Settings
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Details printed on all invoices and billing documents
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={isSavingSettings}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSavingSettings ? "Saving..." : "Save Settings"}
          </button>
        </div>

        {/* Official Brand Emblem Badge */}
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#0B2545] to-[#132f54] text-white shadow-md border border-white/10">
          <div className="w-20 h-14 rounded-xl bg-white/10 p-1.5 flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
            <img src="/logo.png" alt="Jay Bhole Emblem" className="w-full h-full object-contain drop-shadow" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="font-extrabold text-sm tracking-wider uppercase text-white">
                Official Academy Emblem
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full font-semibold">
                Active on All Documents
              </span>
            </div>
            <p className="text-xs text-white/70 mt-0.5">
              This logo is active across all system screens, navigation bars, and printed A4/PDF invoices.
            </p>
          </div>
        </div>

        {settingsError && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{settingsError}</span>
          </div>
        )}
        {settingsSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{settingsSuccess}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Academy / School Name", value: schoolName, setter: setSchoolName, required: true },
            { label: "Contact Phone", value: phone, setter: setPhone, required: true },
            { label: "Email Address", value: email, setter: setEmail },
            { label: "Invoice Prefix (e.g. DS)", value: invoicePrefix, setter: setInvoicePrefix, required: true },
            { label: "GSTIN Number", value: gstin, setter: setGstin, mono: true },
            { label: "Motor Vehicle Licence No.", value: licenceNo, setter: setLicenceNo, mono: true },
          ].map(({ label, value, setter, required, mono }) => (
            <div key={label}>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {label} {required && <span className="text-rose-500">*</span>}
              </label>
              <input
                type="text"
                value={value}
                onChange={(e) => setter(e.target.value)}
                className={`w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-sm ${mono ? "font-mono" : ""}`}
              />
            </div>
          ))}

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Academy Address <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-sm"
            />
          </div>
        </div>

        {/* Fee Configuration */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Course Fee Configuration
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                10 Days Course Fee (₹)
              </label>
              <input
                type="number"
                min={100}
                step={100}
                value={feeTenDays}
                onChange={(e) => setFeeTenDays(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 font-mono font-bold text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                21 Days Course Fee (₹)
              </label>
              <input
                type="number"
                min={100}
                step={100}
                value={feeTwentyOneDays}
                onChange={(e) => setFeeTwentyOneDays(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 font-mono font-bold text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Change Password */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Change Admin Password
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changing username: <span className="font-mono font-bold text-blue-600">{adminUsername}</span>
            </p>
          </div>
        </div>

        {pwError && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{pwError}</span>
          </div>
        )}
        {pwSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{pwSuccess}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Current Password", value: currentPw, setter: setCurrentPw },
            { label: "New Password", value: newPw, setter: setNewPw },
            { label: "Confirm New Password", value: confirmPw, setter: setConfirmPw },
          ].map(({ label, value, setter }) => (
            <div key={label}>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {label}
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  className="w-full px-3.5 py-2 pr-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleChangePassword}
          disabled={isSavingPw || !currentPw || !newPw || !confirmPw}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-md cursor-pointer disabled:opacity-40"
        >
          <Lock className="w-4 h-4" />
          {isSavingPw ? "Changing Password..." : "Update Password"}
        </button>
      </div>

      {/* SECTION 3: Data Backup & Export */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Database Backup & Export
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Download complete backup of all students, payments, and attendance as JSON
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {isExporting ? "Preparing Export..." : "Export Full Database (JSON)"}
          </button>

          <a
            href="/api/export/students"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold text-xs transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Students CSV
          </a>
        </div>
      </div>
    </div>
  );
}
