import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ columnId: string }> }
) {
  try {
    const { columnId } = await params;
    const supabase = await createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      return NextResponse.json({ error: "Nao autenticado" }, { status: 401 });
    }

    // Primeiro deletar todas as tarefas da coluna
    await supabase.from("tasks").delete().eq("column_id", columnId);

    // Depois deletar a coluna
    const { error } = await supabase.from("columns").delete().eq("id", columnId);

    if (error) {
      console.error("Erro ao deletar coluna:", error);
      return NextResponse.json(
        { error: "Erro ao deletar coluna" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro na API:", error);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
