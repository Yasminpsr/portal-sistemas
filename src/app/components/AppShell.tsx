import Sidebar from "./Sidebar";
import FloatingTimer from "./FloatingTimer";
import { TimerProvider } from "../context/TimerContext";
import { UserProvider } from "../context/UserContext";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <TimerProvider>
        <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
          <div className="flex min-h-screen">
            <aside className="w-72 shrink-0 bg-[var(--color-primary)] text-white">
              <Sidebar />
            </aside>

            <div className="w-px bg-[var(--color-border)]" />

            <main className="flex-1">
              <div className="mx-auto max-w-5xl px-8 py-8">
                {children}
              </div>
            </main>
          </div>

          <FloatingTimer />
        </div>
      </TimerProvider>
    </UserProvider>
  );
}