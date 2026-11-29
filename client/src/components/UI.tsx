
import type { ReactNode } from "react";

export function Avatar({
  name,
  photoURL,
  size = "md",
  online = false,
  className = "",
}: {
  name: string;
  photoURL?: string;
  size?: "sm" | "md" | "lg" | "xl";
  online?: boolean;
  className?: string;
}) {
  const sizes = {
    sm: "h-9 w-9 text-xs",
    md: "h-11 w-11 text-sm",
    lg: "h-16 w-16 text-xl",
    xl: "h-24 w-24 text-3xl",
  };

  const colors = [
    "from-violet-500 to-purple-700",
    "from-blue-500 to-cyan-500",
    "from-pink-500 to-rose-600",
    "from-emerald-500 to-teal-600",
    "from-orange-500 to-amber-500",
  ];

  const index = name.charCodeAt(0) % colors.length;

  return (
    <div className={`relative shrink-0 ${className}`}>
      <div
        className={`${sizes[size]} flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${colors[index]} font-bold text-white ring-2 ring-white/10`}
      >
        {photoURL ? (
          <img src={photoURL} alt="" className="h-full w-full object-cover" />
        ) : (
          name
            .split(" ")
            .map((part) => part[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()
        )}
      </div>

      {online && (
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#11101b] bg-emerald-400" />
      )}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.08] bg-[#151421] ${className}`}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">{subtitle}</p>
      </div>
      {action && <div className="w-full shrink-0 sm:w-auto">{action}</div>}
    </div>
  );
}

export function Badge({
  children,
  color = "purple",
}: {
  children: ReactNode;
  color?: "purple" | "green" | "blue" | "orange" | "pink";
}) {
  const styles = {
    purple: "bg-purple-500/10 text-purple-300 border-purple-500/20",
    green: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    blue: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    orange: "bg-orange-500/10 text-orange-300 border-orange-500/20",
    pink: "bg-pink-500/10 text-pink-300 border-pink-500/20",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${styles[color]}`}
    >
      {children}
    </span>
  );
}

export function SectionTitle({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold text-white sm:text-lg">{title}</h2>
      {action}
    </div>
  );
}

export function StatCard({
  title,
  value,
  icon,
  change,
}: {
  title: string;
  value: string;
  icon: ReactNode;
  change: string;
}) {
  return (
    <Card className="p-5 transition hover:border-purple-500/30">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">{title}</span>
        <span className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
          {icon}
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <h3 className="text-3xl font-bold text-white">{value}</h3>
        <span className="text-xs text-emerald-400">{change}</span>
      </div>
    </Card>
  );
}

export function PrimaryButton({
  children,
  onClick,
  className = "",
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-900/20 transition hover:scale-[1.02] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}
