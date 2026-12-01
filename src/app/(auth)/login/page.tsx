import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { LoginForm } from "@/features/auth/login-form";
import { getSession } from "@/lib/auth";
import { safePath } from "@/lib/safe-path";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  if (await getSession()) redirect(safePath(next));
  return (
    <main className="grid min-h-svh place-items-center p-4">
      <div className="card w-full max-w-sm space-y-5 !p-6">
        <Logo />
        <h1 className="text-2xl font-semibold">Masuk</h1>
        {error && <p className="text-sm text-danger-text">Tautan tidak berlaku atau sudah kedaluwarsa.</p>}
        <LoginForm next={next} />
      </div>
    </main>
  );
}
