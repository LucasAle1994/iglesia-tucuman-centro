import AdminShell from "@/features/admin/components/AdminShell/AdminShell";

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
