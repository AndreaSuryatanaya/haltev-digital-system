// Server gagal start bila env kurang (ARCHITECTURE §2.2).
export async function register() {
  const { env } = await import("@/lib/env");
  env();
}
