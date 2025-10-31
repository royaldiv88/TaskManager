
import TaskList from "./components/TaskList";

export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-3xl">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-extrabold text-brand tracking-tight drop-shadow-[0_2px_10px_rgba(124,58,237,0.3)]">
  Task Manager
</h1>

<p className="text-sm text-slate-500 font-bold px-5 ">Manage your tasks effectively</p>            </div>
            
          </div>
        </header>

        <main>
          <div className="bg-white rounded-xl shadow-soft p-6">
            <TaskList />
          </div>
        </main>

        <footer className="mt-6 text-center text-xs text-slate-400">
          Built with <span className="text-primary font-medium">React + TypeScript</span> • Tailwind • Framer Motion
        </footer>
      </div>
    </div>
  );
}
