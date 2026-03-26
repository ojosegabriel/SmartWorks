import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";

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

  const [{ data: columns }, { data: tasks }] = await Promise.all([
    supabase
      .from("columns")
      .select("id,title,position")
      .eq("board_id", boardId)
      .order("position", { ascending: true }),
    supabase
      .from("tasks")
      .select("id,title,description,position,column_id,due_date")
      .order("position", { ascending: true }),
  ]);

  // Filtrar tarefas apenas das colunas deste board
  const columnIds = new Set((columns ?? []).map((c) => c.id));
  const boardTasks = (tasks ?? []).filter((t) => columnIds.has(t.column_id));

  return (
    <KanbanBoard
      boardId={boardId}
      workspaceId={workspaceId}
      boardTitle={board.title}
      initialColumns={columns ?? []}
      initialTasks={boardTasks}
    />
  );
}
