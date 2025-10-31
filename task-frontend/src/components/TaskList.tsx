// src/components/TaskList.tsx
import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import type { Task } from "../types";
import TaskForm from "./TaskForm";
import TaskItem from "./TaskItem";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { FILTERS, type Filter } from "../constants";

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get<Task[]>("/tasks");
      // keep incomplete first, completed last
      setTasks(
        res.data.sort((a, b) => (a.IsCompleted === b.IsCompleted ? 0 : a.IsCompleted ? 1 : -1))
      );
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (description: string) => {
    setSaving(true);
    try {
      await api.post<Task>("/tasks", { Description: description, IsCompleted: false });
      await fetchTasks(); // refresh from server so UI is authoritative
    } catch (e) {
      console.error(e);
      alert("Failed to add task");
    } finally {
      setSaving(false);
    }
  };

  const updateTask = async (id: string, payload: Partial<Task>) => {
    // find existing item
    const existing = tasks.find((t) => t.Id === id);
    if (!existing) return;

    const body = {
      Id: existing.Id,
      Description: payload.Description ?? existing.Description,
      IsCompleted: payload.IsCompleted ?? existing.IsCompleted,
    };

    // keep snapshot for rollback
    const prevTasks = tasks;

    // 1) optimistic UI update
    setTasks((prev) => prev.map((t) => (t.Id === id ? { ...t, ...body } : t)));

    try {
      // 2) send PUT to backend
      const res = await api.put<Task>(`/tasks/${id}`, body);

      // 3) reconcile with server response if provided
      if (res?.data) {
        setTasks((prev) => prev.map((t) => (t.Id === id ? res.data : t)));
      } else {
        // server returned no body (204) — re-sync
        await fetchTasks();
      }
    } catch (err) {
      console.error("Update failed, rolling back", err);
      // rollback to previous list on error
      setTasks(prevTasks);
      alert("Failed to update task — changes reverted.");
    }
  };

  const deleteTask = async (id: string) => {
    if (!confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      await fetchTasks();
    } catch (e) {
      console.error(e);
      alert("Failed to delete task");
    }
  };

  // counts for badges
  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.IsCompleted).length;
    const active = total - completed;
    return { total, completed, active };
  }, [tasks]);

  // compute visible tasks
  const visibleTasks = useMemo(() => {
    switch (filter) {
      case "active":
        return tasks.filter((t) => !t.IsCompleted);
      case "completed":
        return tasks.filter((t) => t.IsCompleted);
      case "all":
      default:
        return tasks;
    }
  }, [tasks, filter]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        {/* Add task form (left) */}
        <div className="flex-1">
          <TaskForm onAdd={addTask} saving={saving} />
        </div>

        {/* Filter controls with new colors (right) */}
        <div className="flex items-center gap-2 mt-3 sm:mt-0" role="tablist" aria-label="Task filters">
          {FILTERS.map((f) => {
            const active = f.key === filter;
            const badge = f.key === "all" ? counts.total : f.key === "active" ? counts.active : counts.completed;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                role="tab"
                aria-selected={active}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition inline-flex items-center gap-2 ${
                  active ? "bg-brand text-white shadow-glow" : "bg-white text-slate-700 border border-slate-100 hover:bg-[var(--bg)]"
                }`}
              >
                <span>{f.label}</span>
                <span className="ml-2 badge" style={{ background: active ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.03)" }}>
                  {badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card p-6">
        {loading ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Loader2 className="animate-spin" /> Loading tasks...
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="text-center text-slate-500 py-12">
            {filter === "all" ? "No tasks yet — add one above ✨" : filter === "active" ? "No active tasks." : "No completed tasks."}
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {visibleTasks.map((task) => (
                <motion.div key={task.Id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} layout>
                  <TaskItem
                    task={task}
                    onToggle={() => updateTask(task.Id, { IsCompleted: !task.IsCompleted })}
                    onDelete={() => deleteTask(task.Id)}
                    onUpdate={(desc) => updateTask(task.Id, { Description: desc })}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
