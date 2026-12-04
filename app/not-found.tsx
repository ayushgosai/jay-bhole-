export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-center px-4">
      <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-3xl mb-4">
        🚗
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
        404 — Page Not Found
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <a
        href="/dashboard"
        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-md transition-colors"
      >
        Back to Dashboard
      </a>
    </div>
  );
}
