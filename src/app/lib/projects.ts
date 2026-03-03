export type ProjectStatus = "ready" | "progress" | "soon";

export type NavNode =
  | { type: "link"; title: string; href: string; tag?: string }
  | {
      type: "group";
      title: string;
      key: string;
      tag?: string;
      status: ProjectStatus;
      match?: string[];
      children: Array<{ title: string; href: string; tag?: string }>;
    };

export const navItems: NavNode[] = [
  { type: "link", title: "Visão geral", href: "/projects" },

  {
    type: "group",
    title: "TeamTasks",
    key: "teamtasks",
    tag: "Java + Next",
    status: "progress",
    match: ["/projects/teamtasks", "/demo/teamtasks"],
    children: [
      { title: "Sobre o projeto", href: "/projects/teamtasks" },
      { title: "Demo • Overview", href: "/demo/teamtasks" },
      { title: "Tarefas", href: "/demo/teamtasks/tasks" },
      { title: "Timer", href: "/teamtasks/timer" },
    ],
  },
  {
    type: "group",
    title: "Doc2Sheet",
    key: "doc2sheet",
    tag: "Em breve",
    status: "soon",
    match: ["/projects/doc2sheet", "/demo/doc2sheet"],
    children: [
      { title: "Sobre o projeto", href: "/projects/doc2sheet" },
      { title: "Demo", href: "/demo/doc2sheet", tag: "Em breve" },
    ],
  },
];