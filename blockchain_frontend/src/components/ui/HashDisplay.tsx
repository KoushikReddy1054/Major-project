import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

interface HashDisplayProps {
  hash: string;
  label?: string;
  className?: string;
  truncate?: boolean;
}

export function HashDisplay({ hash, label, className, truncate = false }: HashDisplayProps) {
  const [copied, setCopied] = useState(false);

  const displayHash = truncate ? `${hash.slice(0, 16)}...${hash.slice(-16)}` : hash;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="hash-display flex items-center justify-between gap-2 group">
        <code className="text-primary flex-1">{displayHash}</code>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleCopy}
        >
          {copied ? (
            <Check className="w-3 h-3 text-success" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
        </Button>
      </div>
    </div>
  );
}
