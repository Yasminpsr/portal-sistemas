import Link from "next/link";

export default function TeamTasksPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">TeamTasks</h1>
          <p className="opacity-80">
            App para organizações/times controlarem tarefas, status e tempo gasto (timer).
          </p>
        </div>

        <Link
          href="/demo/teamtasks"
          className="rounded-lg bg-black px-4 py-2 text-sm text-white hover:opacity-90"
        >
          Abrir Demo
        </Link>
      </div>

      <div className="rounded-xl border p-4">
        <div className="font-medium mb-2">Funcionalidades (já no backend)</div>
        <ul className="list-disc pl-5 space-y-1 text-sm opacity-80">
          <li>Auth (JWT), Swagger</li>
          <li>Organizações e membros</li>
          <li>Convites por token</li>
          <li>Tasks: criar/listar/status/assign</li>
          <li>Timer por task: start/pause/summary</li>
          <li>Erros padronizados (401/403 JSON)</li>
        </ul>
      </div>
    </div>
  );
}