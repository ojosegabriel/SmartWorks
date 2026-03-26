import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/SignOutButton";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getSession();

  if (!data.session) {
    redirect("/login");
  }

  const email = data.session.user.email ?? data.session.user.id;

  return (
    <div className="min-h-screen w-full bg-zinc-50 dark:bg-black">
      <header className="mx-auto max-w-6xl px-4 py-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Sessao ativa</p>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            SmartWorks Kanban
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{email}</p>
        </div>
        <SignOutButton />
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-12">{children}</main>
    </div>
  );
}

