"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminPanel } from "@/components/AdminPanel";

type AuthState = "loading" | "guest" | "admin";

export default function AdminPage() {
  const [auth, setAuth] = useState<AuthState>("loading");

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((data) => setAuth(data.admin ? "admin" : "guest"))
      .catch(() => setAuth("guest"));
  }, []);

  if (auth === "loading") {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-stone-500">Comprobando sesión...</p>
      </main>
    );
  }

  if (auth === "guest") {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm space-y-6">
          <h1 className="text-xl font-medium text-stone-800 dark:text-stone-200 text-center">
            Acceso restringido
          </h1>
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const password = (form.querySelector('input[name="password"]') as HTMLInputElement)?.value;
              const res = await fetch("/api/auth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
              });
              if (res.ok) setAuth("admin");
              else alert("Contraseña incorrecta");
            }}
          >
            <input
              type="password"
              name="password"
              placeholder="Contraseña"
              className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400"
              autoFocus
            />
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900 font-medium hover:bg-stone-700 dark:hover:bg-stone-300 transition"
            >
              Entrar
            </button>
          </form>
          <p className="text-center">
            <Link href="/" className="text-sm text-stone-500 hover:text-stone-700 dark:hover:text-stone-400">
              ← Volver al portfolio
            </Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-stone-200 dark:border-stone-700 bg-white/80 dark:bg-stone-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-lg font-medium text-stone-800 dark:text-stone-200">
            Panel admin
          </span>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300"
            >
              Ver portfolio
            </Link>
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/auth", { method: "DELETE" });
                setAuth("guest");
              }}
              className="text-sm text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-10">
        <AdminPanel />
      </div>
    </main>
  );
}
