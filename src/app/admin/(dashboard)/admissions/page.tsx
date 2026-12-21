import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/session";
import { AdmissionsManager } from "@/components/admin/admissions-manager";

export default async function AdminAdmissionsPage() {
  const session = await getAdminSession();
  if (!session || !["super_admin", "admin"].includes(session.role)) {
    redirect("/admin");
  }
  return <AdmissionsManager />;
}
