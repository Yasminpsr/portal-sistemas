import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <div className="flex min-h-screen">
        {/* Sidebar fixa */}
        <aside className="w-[280px] shrink-0 bg-[var(--color-primary)] text-white sticky top-0 h-screen">
          <Sidebar />
        </aside>

        {/* Divisor colado no sidebar */}
        <div className="w-px bg-gradient-to-b from-transparent via-[var(--color-border)] to-transparent opacity-70" />

        {/* Conteúdo */}
        <main className="flex-1">
          <div className="mx-auto max-w-5xl px-8 py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}