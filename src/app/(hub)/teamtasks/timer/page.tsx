import TeamTasksTimer from "@/app/components/TeamTasksTimer";

export default function TeamTasksTimerPage() {
  // por enquanto hardcoded (pra validar)
  // depois a gente pega do “context” / seleção de org + task
  const orgId = "COLOQUE_SEU_ORG_ID";
  const taskId = "COLOQUE_SEU_TASK_ID";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">TeamTasks • Timer</h1>
      <p className="text-sm opacity-70">
        Start/Pause/Summary consumindo a API real.
      </p>

      <TeamTasksTimer orgId={orgId} taskId={taskId} />
    </div>
  );
}