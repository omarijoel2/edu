import React from "react";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: 'red' | 'amber' | 'green' | 'critical' | 'high' | 'medium' | 'low' | string;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const s = status.toLowerCase();
  
  let variant: 'default' | 'destructive' | 'outline' | 'secondary' = 'default';
  let colorClass = '';

  if (['red', 'critical', 'high'].includes(s)) {
    variant = 'destructive';
  } else if (['amber', 'medium', 'warning'].includes(s)) {
    // Custom warning style
    colorClass = 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/25';
    variant = 'outline';
  } else if (['green', 'low', 'optimal', 'stable', 'healthy'].includes(s)) {
    // Custom success style
    colorClass = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/25';
    variant = 'outline';
  } else {
    variant = 'secondary';
  }

  const displayLabel = label || status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <Badge 
      variant={variant} 
      className={`${colorClass} font-medium uppercase tracking-wider text-[10px] px-2 py-0.5 ${className || ''}`}
      data-testid={`badge-status-${s}`}
    >
      {displayLabel}
    </Badge>
  );
}