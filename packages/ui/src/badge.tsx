import type { ReactNode } from "react";

export function Badge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: "default" | "trust" | "warning";
}) {
  const styles = {
    default: "bg-surface-container text-on-surface-variant",
    trust: "bg-primary-container/20 text-primary",
    warning: "bg-amber-100 text-amber-900",
  };
  return (
    <span
      className={`inline-flex items-center rounded-chip px-2.5 py-1 text-xs font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
}
