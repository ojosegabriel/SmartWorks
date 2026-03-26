import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function WorkspacePage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("id,name,description,created_at")
    .eq("id", workspaceId)
    .maybeSingle();

  if (!workspace) notFound();

  async function createBoard(formData: FormData) {
    "use server";
    const title = String(formData.get("title") ?? "").trim();
    if (!title) return;

    const supabase = await (await import("@/lib/supabase/server")).createSupabaseServerClient();
    const { data: ws } = await supabase
      .from("workspaces")
      .select("id")
      .eq("id", workspaceId)
      .maybeSingle();

    if (!ws) {
      redirect("/dashboard");
    }

    await supabase.from("boards").insert({
      title,
      workspace_id: workspaceId,
    });
  }

  const { data: boards } = await supabase
    .from("boards")
    .select("id,title,created_at")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  return (
    <div className="grid gap-6">
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Workspace</p>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {workspace.name}
            </h2>
            {workspace.description ? (
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {workspace.description}
              </p>
            ) : null}
          </div>

          <Link
            href="/dashboard"
            className="text-sm font-medium underline underline-offset-2 text-zinc-900 dark:text-zinc-50"
          >
            Voltar
          </Link>
        </div>

        <form action={createBoard} className="mt-4 flex flex-col gap-3 max-w-lg">
          <input
            name="title"
            placeholder="Título do board"
            className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:focus:border-zinc-600"
            required
          />
          <button className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-black w-fit">
            Criar board
          </button>
        </form>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Boards
        </h3>

        {boards && boards.length > 0 ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {boards.map((b) => (
              <li
                key={b.id}
                className="rounded-md border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <Link
                  href={`/w/${workspaceId}/b/${b.id}`}
                  className="font-semibold text-zinc-900 dark:text-zinc-50 underline underline-offset-2"
                >
                  {b.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            Nenhum board criado ainda.
          </p>
        )}
      </div>
    </div>
  );
}

