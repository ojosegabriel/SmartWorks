"use client";

import { useState, useCallback } from "react";
import { KanbanColumn } from "./KanbanColumn";
import { AddColumnForm } from "./AddColumnForm";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  position: number;
  column_id: string;
  due_date?: string | null;
}

export interface Column {
  id: string;
  title: string;
  position: number;
}

interface KanbanBoardProps {
  boardId: string;
  workspaceId: string;
  boardTitle: string;
  initialColumns: Column[];
  initialTasks: Task[];
}

export function KanbanBoard({
  boardId,
  workspaceId,
  boardTitle,
  initialColumns,
  initialTasks,
}: KanbanBoardProps) {
  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const getTasksByColumn = useCallback(
    (columnId: string) => {
      return tasks
        .filter((t) => t.column_id === columnId)
        .sort((a, b) => a.position - b.position);
    },
    [tasks]
  );

  const handleDragStart = useCallback((task: Task) => {
    setDraggedTask(task);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedTask(null);
    setDragOverColumn(null);
  }, []);

  const handleDragOver = useCallback((columnId: string) => {
    setDragOverColumn(columnId);
  }, []);

  const handleDrop = useCallback(
    async (targetColumnId: string, targetPosition?: number) => {
      if (!draggedTask) return;

      const tasksInTargetColumn = getTasksByColumn(targetColumnId);
      const newPosition =
        targetPosition !== undefined
          ? targetPosition
          : tasksInTargetColumn.length > 0
          ? Math.max(...tasksInTargetColumn.map((t) => t.position)) + 1
          : 0;

      // Atualização otimista
      setTasks((prev) =>
        prev.map((t) =>
          t.id === draggedTask.id
            ? { ...t, column_id: targetColumnId, position: newPosition }
            : t
        )
      );

      // Atualizar no servidor
      try {
        const response = await fetch("/api/tasks/move", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            taskId: draggedTask.id,
            targetColumnId,
            newPosition,
          }),
        });

        if (!response.ok) {
          // Reverter se falhar
          setTasks((prev) =>
            prev.map((t) =>
              t.id === draggedTask.id
                ? {
                    ...t,
                    column_id: draggedTask.column_id,
                    position: draggedTask.position,
                  }
                : t
            )
          );
        }
      } catch {
        // Reverter se falhar
        setTasks((prev) =>
          prev.map((t) =>
            t.id === draggedTask.id
              ? {
                  ...t,
                  column_id: draggedTask.column_id,
                  position: draggedTask.position,
                }
              : t
          )
        );
      }

      setDraggedTask(null);
      setDragOverColumn(null);
    },
    [draggedTask, getTasksByColumn]
  );

  const handleAddTask = useCallback(
    async (columnId: string, title: string) => {
      const tasksInColumn = getTasksByColumn(columnId);
      const newPosition =
        tasksInColumn.length > 0
          ? Math.max(...tasksInColumn.map((t) => t.position)) + 1
          : 0;

      const tempId = `temp-${Date.now()}`;
      const newTask: Task = {
        id: tempId,
        title,
        description: null,
        position: newPosition,
        column_id: columnId,
      };

      // Atualização otimista
      setTasks((prev) => [...prev, newTask]);

      try {
        const response = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            columnId,
            title,
            position: newPosition,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setTasks((prev) =>
            prev.map((t) => (t.id === tempId ? { ...t, id: data.id } : t))
          );
        } else {
          setTasks((prev) => prev.filter((t) => t.id !== tempId));
        }
      } catch {
        setTasks((prev) => prev.filter((t) => t.id !== tempId));
      }
    },
    [getTasksByColumn]
  );

  const handleDeleteTask = useCallback(async (taskId: string) => {
    const taskToDelete = tasks.find((t) => t.id === taskId);
    if (!taskToDelete) return;

    // Atualização otimista
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        // Reverter se falhar
        setTasks((prev) => [...prev, taskToDelete]);
      }
    } catch {
      setTasks((prev) => [...prev, taskToDelete]);
    }
  }, [tasks]);

  const handleAddColumn = useCallback(
    async (title: string) => {
      const newPosition =
        columns.length > 0
          ? Math.max(...columns.map((c) => c.position)) + 1
          : 0;

      const tempId = `temp-${Date.now()}`;
      const newColumn: Column = {
        id: tempId,
        title,
        position: newPosition,
      };

      // Atualização otimista
      setColumns((prev) => [...prev, newColumn]);

      try {
        const response = await fetch("/api/columns", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            boardId,
            title,
            position: newPosition,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setColumns((prev) =>
            prev.map((c) => (c.id === tempId ? { ...c, id: data.id } : c))
          );
        } else {
          setColumns((prev) => prev.filter((c) => c.id !== tempId));
        }
      } catch {
        setColumns((prev) => prev.filter((c) => c.id !== tempId));
      }
    },
    [boardId, columns]
  );

  const handleDeleteColumn = useCallback(async (columnId: string) => {
    const columnToDelete = columns.find((c) => c.id === columnId);
    const tasksInColumn = tasks.filter((t) => t.column_id === columnId);
    
    if (!columnToDelete) return;

    // Atualização otimista
    setColumns((prev) => prev.filter((c) => c.id !== columnId));
    setTasks((prev) => prev.filter((t) => t.column_id !== columnId));

    try {
      const response = await fetch(`/api/columns/${columnId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        // Reverter se falhar
        setColumns((prev) => [...prev, columnToDelete]);
        setTasks((prev) => [...prev, ...tasksInColumn]);
      }
    } catch {
      setColumns((prev) => [...prev, columnToDelete]);
      setTasks((prev) => [...prev, ...tasksInColumn]);
    }
  }, [columns, tasks]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Board</p>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {boardTitle}
          </h1>
        </div>
        <a
          href={`/w/${workspaceId}`}
          className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
        >
          Voltar
        </a>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns
          .sort((a, b) => a.position - b.position)
          .map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={getTasksByColumn(column.id)}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onDeleteColumn={handleDeleteColumn}
              isDragOver={dragOverColumn === column.id}
              draggedTask={draggedTask}
            />
          ))}

        <AddColumnForm onAddColumn={handleAddColumn} />
      </div>
    </div>
  );
}
