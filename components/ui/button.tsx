import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/format";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  icon?: ReactNode;
};

const variants = {
  primary: "bg-[var(--accent)] text-[var(--color-on-accent)] hover:bg-[var(--accent-strong)]",
  secondary:
    "border border-[var(--border-strong)] bg-[var(--background-elevated)] text-[var(--text)] hover:bg-[var(--surface-soft)]",
  ghost: "text-[var(--text-muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text)]",
  danger: "bg-[var(--danger)] text-[var(--color-on-accent)] hover:bg-[var(--accent-strong)]"
};

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-14 px-6 text-base",
  icon: "h-11 w-11 p-0"
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  icon,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "steep-button focus-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--radius-sm)] font-medium whitespace-nowrap transition disabled:pointer-events-none disabled:opacity-45",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
