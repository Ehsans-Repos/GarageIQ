import type { InputHTMLAttributes } from "react";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-xl border border-outline/30 bg-surface-container px-4 py-3 font-body text-on-surface outline-none focus:border-secondary ${className}`}
      {...props}
    />
  );
}
