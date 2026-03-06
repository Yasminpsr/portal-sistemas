import TeamTasksTimer from "@/app/components/TeamTasksTimer";

export default function TeamTasksTimerPage() {
  // por enquanto hardcoded (pra validar)
  // depois a gente pega do “context” / seleção de org + task
  const orgId = "5b685a18-3e4c-4ac7-b313-0c816d3f57c0";
  const taskId = "b7dc248e-1522-414a-8528-b1b351649e6f";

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