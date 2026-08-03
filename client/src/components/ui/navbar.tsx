import { type ReactNode } from "react";
import { cn } from "../../utils/cn";

interface NavbarProps {
  children: ReactNode;
  className?: string;
}

export function Navbar({ children, className }: NavbarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur md:px-6",
        className,
      )}
    >
      {children}
    </header>
  );
}
