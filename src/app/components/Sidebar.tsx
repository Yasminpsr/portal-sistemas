"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { navItems, NavNode } from "../lib/projects";
import { useUser } from "../context/UserContext";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearUser } = useUser();

  function handleLogout() {
    localStorage.removeItem("accessToken");
    sessionStorage.removeItem("accessToken");
    localStorage.removeItem("timerState");
    clearUser();
    router.push("/login");
  }

  return (
    <div
      className={[
        "h-full shrink-0",
        "bg-[var(--color-primary)] text-white",
        "p-4",
      ].join(" ")}
    >
      <div className="mb-8">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white ring-1 ring-white/10">
            {(user?.name ?? "U").charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 space-y-0">
            <div className="truncate text-lg font-semibold leading-tight">
              {user?.name ?? "Carregando..."}
            </div>

            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em]">
              <span className="text-white/35">{user?.role ?? "..."}</span>
              <span className="text-white/20">·</span>
              <button
                type="button"
                onClick={handleLogout}
                className="font-medium tracking-normal text-sky-300 transition-colors hover:text-white hover:underline"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <nav className="space-y-1">
        {navItems.map((node) => {
          if (node.type === "link") {
            return (
              <NavItem
                key={node.href}
                href={node.href}
                label={node.title}
                pathname={pathname}
                tag={node.tag}
              />
            );
          }

          return <NavGroup key={node.key} node={node} pathname={pathname} />;
        })}
      </nav>
    </div>
  );
}

function NavGroup({
  node,
  pathname,
}: {
  node: Extract<NavNode, { type: "group" }>;
  pathname: string;
}) {
  const shouldOpen = useMemo(() => {
    const matches = node.match ?? node.children.map((c) => c.href);
    return matches.some((p) => pathname.startsWith(p));
  }, [pathname, node]);

  const [open, setOpen] = useState(shouldOpen);

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={[
          "btn-ghost-dark w-full justify-between px-3 py-2",
          "transition-transform hover:scale-[1.02] active:scale-[0.98]",
          "hover:shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_8px_24px_rgba(0,0,0,0.25)]",
        ].join(" ")}
      >
        <span className="flex items-center gap-2">
          <span className="text-white/90">{node.title}</span>
          {node.tag ? <span className="badge-dark">{node.tag}</span> : null}
        </span>

        <span className="text-xs text-white/70">{open ? "▾" : "▸"}</span>
      </button>

      {open && (
        <div className="ml-3 space-y-1 border-l border-white/10 pl-3">
          {node.children.map((c) => (
            <NavItem
              key={c.href}
              href={c.href}
              label={c.title}
              pathname={pathname}
              tag={c.tag}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function NavItem({
  href,
  label,
  pathname,
  tag,
}: {
  href: string;
  label: string;
  pathname: string;
  tag?: string;
}) {
  const active = pathname === href;

  return (
    <Link
    href={href}
    className={[
      "group flex items-center justify-between rounded-lg px-3 py-2 text-sm",
      "transition-all duration-200 ease-out",
      "hover:scale-[1.03] active:scale-[0.98]",
      active
        ? [
            "bg-[var(--color-accent)] text-white",
            "shadow-[0_0_0_1px_rgba(20,184,166,0.35),0_12px_30px_rgba(0,0,0,0.35)]",
          ].join(" ")
        : [
            "text-white/80",
            "hover:text-white",
            "hover:bg-white/10",
            "hover:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.25)]",
          ].join(" "),
      ].join(" ")}
    >
      <span className="truncate transition-opacity duration-200 group-hover:opacity-100">
      {label}
    </span>

    {tag ? (
      <span
        className={[
          "transition-all duration-200",
          active ? "badge-active" : "badge-dark group-hover:opacity-100",
        ].join(" ")}
      >
        {tag}
      </span>
    ) : null}
    </Link>
  );
}