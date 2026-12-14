import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getClerkUserPrimaryEmail, isAdminEmail } from "@/lib/auth";
import AdminDashboardClient from "./AdminDashboardClient";

async function AdminPage() {
  const user = await currentUser();
  if (!user) redirect("/");

  const userEmail = getClerkUserPrimaryEmail(user);
  if (!isAdminEmail(userEmail)) redirect("/dashboard");

  return <AdminDashboardClient />;
}

export default AdminPage;
