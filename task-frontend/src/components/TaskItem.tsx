import { useState } from "react";
import type { Task } from "../types";
import { Edit2, Trash2, Check, X } from "lucide-react";

interface Props {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  onUpdate: (newDescription: string) => void;
}

export default function TaskItem({ task, onToggle, onDelete, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(task.Description);

  const save = () => {
    const t = text.trim();
    if (!t) return;
    onUpdate(t);
    setEditing(false);
  };

  return (
    <div className="flex items-center gap-4 p-4 rounded-lg border border-slate-100 card hover:shadow-soft transition">
      {/* Toggle button (brand style) */}
      <button
        onClick={onToggle}
        aria-label="toggle complete"
        aria-pressed={task.IsCompleted}
        title={task.IsCompleted ? "Mark as active" : "Mark as completed"}
        className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 focus:outline-none
          ${task.IsCompleted
            ? "bg-brand text-white border-brand shadow-glow"
            : "bg-white text-slate-500 border-slate-300 hover:border-brand/80 hover:text-brand"}
        `}
      >
        {task.IsCompleted ? (
          <Check size={18} />
        ) : (
          <div className="w-4 h-4 rounded-full border border-slate-300" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            className="w-full p-2 border rounded-md input-focus text-sm"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") {
                setEditing(false);
                setText(task.Description);
              }
            }}
            autoFocus
          />
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className={`text-sm font-medium truncate ${task.IsCompleted ? "line-through text-slate-400" : "text-slate-900"}`}>
                {task.Description}
              </div>
              {/* subtle completed badge */}
              {task.IsCompleted && (
                <div className="text-xs text-mint-600 mt-1 text-mint-700">
                  <span className="text-xs font-medium" style={{color: "var(--mint)"}}>Completed ✓</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {editing ? (
          <>
            <button onClick={save} className="px-3 py-1 rounded-md bg-brand text-white text-sm flex items-center gap-1 hover:bg-[color:var(--brand)] transition">
              <Check size={14} /> Save
            </button>
            <button onClick={() => { setEditing(false); setText(task.Description); }} className="px-3 py-1 rounded-md bg-slate-100 text-slate-600 text-sm flex items-center gap-1">
              <X size={14} /> Cancel
            </button>
          </>
        ) : (
          <>
            <button onClick={() => { setEditing(true); setText(task.Description); }} className="p-2 rounded-md hover:bg-slate-50 text-slate-600" title="Edit">
              <Edit2 size={16} />
            </button>
            <button onClick={onDelete} className="p-2 rounded-md hover:bg-slate-50 text-coral-500" title="Delete">
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
