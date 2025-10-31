// src/components/TaskForm.tsx
import React, { useState } from "react";
import { Plus } from "lucide-react";

interface Props {
  onAdd: (description: string) => void;
  saving?: boolean;
}

export default function TaskForm({ onAdd, saving = false }: Props) {
  const [text, setText] = useState("");

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t) return;
    onAdd(t);
    setText("");
  };

  return (
    <form onSubmit={submit} className="flex gap-3 items-center">
      <input
        className="flex-1 p-3 rounded-lg border border-slate-200 input-focus shadow-sm bg-white text-slate-800"
        placeholder="Add a task (e.g. Buy groceries)"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="New task"
      />
      <button
        type="submit"
        disabled={saving}
        aria-label="Add task"
        className="flex items-center gap-2 px-4 py-2 bg-coral text-white rounded-lg font-medium shadow hover:brightness-95 disabled:opacity-60"
      >
        <Plus size={16} />
        <span>{saving ? "Saving..." : "Add"}</span>
      </button>
    </form>
  );
}
