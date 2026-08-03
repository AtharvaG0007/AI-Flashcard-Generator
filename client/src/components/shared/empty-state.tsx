import { type ComponentType } from "react";
import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { Card } from "../ui/card";

interface EmptyStateProps {
  action?: string;
  actionHref?: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  onAction?: () => void;
  title: string;
}

export function EmptyState({
  action,
  actionHref,
  description,
  icon: Icon,
  onAction,
  title,
}: EmptyStateProps) {
  return (
    <Card className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 rounded-md bg-secondary p-3">
        <Icon className="h-6 w-6 text-muted-foreground" aria-hidden />
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action && actionHref ? (
        <Link
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          to={actionHref}
        >
          {action}
        </Link>
      ) : null}
      {action && !actionHref ? (
        <Button className="mt-5" onClick={onAction}>
          {action}
        </Button>
      ) : null}
    </Card>
  );
}
