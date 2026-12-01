import { redirect } from "next/navigation";
import { NoAccess } from "@/components/shared/no-access";
import { requireSession } from "@/lib/auth";

export default async function Home() {
  const session = await requireSession();
  if (session.isAdmin) redirect("/admin");
  if (session.membership) redirect("/portal");
  return <NoAccess email={session.email} />;
}
