import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, AlertCircle, Clock } from "lucide-react";

type Status = "authentic" | "tampered" | "not-found" | "pending";

interface StatusBadgeProps {
  status: Status;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
}

const statusConfig = {
  authentic: {
    label: "Authentic",
    icon: CheckCircle2,
    className: "bg-success/10 text-success border-success/30",
  },
  tampered: {
    label: "Tampered",
    icon: XCircle,
    className: "bg-destructive/10 text-destructive border-destructive/30 animate-pulse",
  },
  "not-found": {
    label: "Not Found",
    icon: AlertCircle,
    className: "bg-warning/10 text-warning border-warning/30",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-muted text-muted-foreground border-border",
  },
};

const sizeConfig = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-3 py-1 text-sm",
  lg: "px-4 py-2 text-base",
};

export function StatusBadge({ status, size = "md", showIcon = true }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        config.className,
        sizeConfig[size]
      )}
    >
      {showIcon && <Icon className="w-3.5 h-3.5" />}
      {config.label}
    </div>
  );
}
