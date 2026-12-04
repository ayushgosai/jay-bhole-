import { getSession } from "@/lib/auth/session";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <DashboardShell adminUsername={session?.username || "admin"}>
      {children}
    </DashboardShell>
  );
}
