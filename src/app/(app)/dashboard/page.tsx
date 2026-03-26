export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await (await import("@/lib/supabase/server")).createSupabaseServerClient();

  async function createWorkspace(formData: FormData) {
    "use server";
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    if (!name) return;

    const supabase = await (await import("@/lib/supabase/server")).createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;

    await supabase.from("workspaces").insert({
      name,
      description: description || null,
      owner_id: auth.user.id,
    });
  }

  const { data: workspaces } = await supabase
    .from("workspaces")
    .select("id,name,description,created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="grid gap-6">
      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Workspaces
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Crie um workspace para organizar seus boards.
        </p>

        <form action={createWorkspace} className="mt-4 grid gap-3 max-w-lg">
          <input
            name="name"
            placeholder="Nome do workspace"
            className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:focus:border-zinc-600"
            required
          />
          <input
            name="description"
            placeholder="Descrição (opcional)"
            className="rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:focus:border-zinc-600"
          />
          <button className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-black w-fit">
            Criar workspace
          </button>
        </form>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Seus workspaces
        </h3>

        {workspaces && workspaces.length > 0 ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {workspaces.map((w) => (
              <li key={w.id} className="rounded-md border border-zinc-200 p-4 dark:border-zinc-800">
                <a
                  href={`/w/${w.id}`}
                  className="font-semibold text-zinc-900 dark:text-zinc-50 underline underline-offset-2"
                >
                  {w.name}
                </a>
                {w.description ? (
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {w.description}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            Você ainda não tem workspaces.
          </p>
        )}
      </div>
    </div>
  );
}

