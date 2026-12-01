"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { DEMO_ADMIN, DEMO_SESSION_KEY } from "@/demo/session";

export function DemoLogin() {
  const router = useRouter();
  const [email, setEmail] = useState<string>(DEMO_ADMIN.email);
  const [password, setPassword] = useState<string>(DEMO_ADMIN.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(DEMO_SESSION_KEY) === "admin") router.replace("/");
    else setReady(true);
  }, [router]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim().toLowerCase() !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) {
      setError("Email atau password demo belum sesuai.");
      return;
    }
    localStorage.setItem(DEMO_SESSION_KEY, "admin");
    router.replace("/");
    router.refresh();
  }

  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden bg-[#f5f7fb] p-4">
      <div className="pointer-events-none absolute -left-32 -top-36 size-[420px] rounded-full bg-blue-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 size-[440px] rounded-full bg-cyan-100/70 blur-3xl" />
      <div className="relative grid w-full max-w-[940px] overflow-hidden rounded-[28px] border bg-card shadow-overlay md:grid-cols-[1fr_1fr]">
        <section className="hidden flex-col justify-between bg-[#102b56] p-10 text-white md:flex">
          <div><div className="inline-flex rounded-xl bg-white p-2"><Logo /></div><p className="label-mono mt-16 text-blue-200">HALTEV DIGITAL SERVICE</p><h1 className="mt-4 max-w-sm text-4xl font-semibold leading-tight tracking-tight">Semua ide konten, satu ruang kerja.</h1><p className="mt-4 max-w-sm text-sm leading-6 text-blue-100/80">Rencanakan konten, kolaborasi dengan client, dan pantau progres dalam satu dashboard.</p></div>
          <div className="flex items-center gap-3 text-sm text-blue-100"><span className="grid size-9 place-items-center rounded-full bg-white/10"><Sparkles size={16}/></span>Workspace demo Haltev Studio</div>
        </section>
        <section className="p-6 sm:p-10 md:p-12">
          <div className="mb-10 md:hidden"><Logo /></div>
          <div className="mb-8 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"><Sparkles size={13}/> DEMO LOGIN</div>
          <h2 className="text-2xl font-semibold tracking-tight">Selamat datang kembali</h2>
          <p className="mt-2 text-sm text-muted-foreground">Masuk menggunakan akun admin demo sementara.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="block space-y-2"><span className="text-sm font-medium">Email</span><input autoComplete="username" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/20" /></label>
            <label className="block space-y-2"><span className="text-sm font-medium">Password</span><span className="relative block"><input autoComplete="current-password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-lg border bg-card px-3 pr-11 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/20"/><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
            {error && <p role="alert" className="rounded-lg bg-danger-tint px-3 py-2 text-sm text-danger-text">{error}</p>}
            <button type="submit" disabled={!ready} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition hover:bg-primary-hover disabled:opacity-60">Masuk ke demo <ArrowRight size={16}/></button>
          </form>
          <div className="mt-6 rounded-xl border border-dashed bg-surface-2 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Akun admin sementara</p><p className="mt-2 text-sm"><span className="text-muted-foreground">Email:</span> <span className="font-medium">{DEMO_ADMIN.email}</span></p><p className="mt-1 text-sm"><span className="text-muted-foreground">Password:</span> <span className="font-medium">{DEMO_ADMIN.password}</span></p></div>
          <p className="mt-6 text-center text-xs text-muted-foreground">Akun demo hanya tersimpan di browser ini. Tidak ada layanan eksternal yang digunakan.</p>
        </section>
      </div>
    </main>
  );
}
