import { type ReactNode } from "react";
import { cn } from "../../utils/cn";

interface SidebarProps {
  children: ReactNode;
  className?: string;
}

export function Sidebar({ children, className }: SidebarProps) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen w-64 shrink-0 border-r bg-card/80 px-3 py-4 backdrop-blur lg:block",
        className,
      )}
    >
      {children}
    </aside>
  );
}
