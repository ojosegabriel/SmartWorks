import { redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SignUpForm } from "@/components/SignUpForm";

export const dynamic = "force-dynamic";

export default async function SignUpPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getSession();

  if (data.session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-50 dark:bg-black">
      <div className="w-full max-w-md px-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Criar conta
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Cadastre-se para criar e gerenciar workspaces e boards.
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <SignUpForm />
        </div>

        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Já tem uma conta?{" "}
          <Link href="/login" className="font-medium text-zinc-900 dark:text-zinc-50 underline underline-offset-2">
            Entrar
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

