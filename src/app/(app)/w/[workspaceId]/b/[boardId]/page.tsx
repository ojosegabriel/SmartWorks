import { notFound } from "next/navigation";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function BoardPage({
  params,
}: {
  params: Promise<{ workspaceId: string; boardId: string }>;
}) {
  const { workspaceId, boardId } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: board } = await supabase
    .from("boards")
    .select("id,title,workspace_id")
    .eq("id", boardId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (!board) notFound();

  async function createColumn(formData: FormData) {
    "use server";
    const title = String(formData.get("title") ?? "").trim();
    if (!title) return;

    const supabase = await (await import("@/lib/supabase/server")).createSupabaseServerClient();

    const { data: existing } = await supabase
      .from("columns")
      .select("position")
      .eq("board_id", boardId)
      .order("position", { ascending: false })
      .limit(1);

    const nextPosition = (existing?.[0]?.position ?? 0) + 1;

    await supabase.from("columns").insert({
      board_id: boardId,
      title,
      position: nextPosition,
    });
  }

  async function createTask(formData: FormData) {
    "use server";
    const title = String(formData.get("title") ?? "").trim();
    const columnId = String(formData.get("column_id") ?? "").trim();
    if (!title || !columnId) return;

    const supabase = await (await import("@/lib/supabase/server")).createSupabaseServerClient();

    const { data: existing } = await supabase
      .from("tasks")
      .select("position")
      .eq("column_id", columnId)
      .order("position", { ascending: false })
      .limit(1);

    const nextPosition = (existing?.[0]?.position ?? 0) + 1;

    await supabase.from("tasks").insert({
      column_id: columnId,
      title,
      position: nextPosition,
    });
  }

  const [{ data: columns }, { data: tasks }] = await Promise.all([
    supabase
      .from("columns")
      .select("id,title,position")
      .eq("board_id", boardId)
      .order("position", { ascending: true }),
    supabase
      .from("tasks")
      .select("id,title,description,position,column_id")
      .order("position", { ascending: true }),
  ]);

  const tasksByColumn = new Map<string, typeof tasks>();
  for (const c of columns ?? []) {
    tasksByColumn.set(c.id, []);
  }
  for (const t of tasks ?? []) {
    const arr = tasksByColumn.get(t.column_id) ?? [];
    arr.push(t);
    tasksByColumn.set(t.column_id, arr);
  }

  return (
    <div className="grid gap-6">
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Board</p>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {board.title}
            </h2>
          </div>
          <Link
            href={`/w/${workspaceId}`}
            className="text-sm font-medium underline underline-offset-2 text-zinc-900 dark:text-zinc-50"
          >
            Voltar
          </Link>
        </div>

        <form action={createColumn} className="mt-4 flex gap-2 max-w-lg">
          <input
            name="title"
            placeholder="Nova lista (coluna)"
            className="flex-1 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:focus:border-zinc-600"
            required
          />
          <button className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-black">
            Adicionar
          </button>
        </form>
      </div>

      <div className="overflow-x-auto">
        <div className="flex gap-4 min-w-max pb-2">
          {(columns ?? []).map((col) => (
            <section
              key={col.id}
              className="w-[320px] shrink-0 rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
                  {col.title}
                </h3>
              </div>

              <div className="p-4 grid gap-3">
                <form action={createTask} className="grid gap-2">
                  <input type="hidden" name="column_id" value={col.id} />
                  <input
                    name="title"
                    placeholder="Nova tarefa"
                    className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:focus:border-zinc-600"
                    required
                  />
                  <button className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900">
                    Adicionar tarefa
                  </button>
                </form>

                <ul className="grid gap-2">
                  {(tasksByColumn.get(col.id) ?? []).map((t) => (
                    <li
                      key={t.id}
                      className="rounded-md border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <p className="font-medium text-zinc-900 dark:text-zinc-50">
                        {t.title}
                      </p>
                      {t.description ? (
                        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                          {t.description}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}

          {(columns?.length ?? 0) === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
              Nenhuma lista ainda. Crie a primeira acima.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

