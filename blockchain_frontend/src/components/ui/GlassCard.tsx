import { cn } from "@/lib/utils";
import { motion, HTMLMotionProps } from "framer-motion";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  variant?: "default" | "glow" | "gradient";
  children: React.ReactNode;
}

export function GlassCard({
  variant = "default",
  className,
  children,
  ...props
}: GlassCardProps) {
  const variants = {
    default: "glass-card",
    glow: "glass-card pulse-glow",
    gradient: "glass-card gradient-border",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(variants[variant], "p-6", className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}
