import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AttributeBarProps {
  label: string;
  value: number;
  color?: string;
  max?: number;
}

export function AttributeBar({ label, value, color = "bg-primary", max = 100 }: AttributeBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  
  // Determine color based on value tiers if default
  let barColor = color;
  if (color === "bg-primary") {
    if (value >= 90) barColor = "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]";
    else if (value >= 75) barColor = "bg-teal-400";
    else if (value >= 60) barColor = "bg-yellow-400";
    else barColor = "bg-slate-500";
  }

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-end text-xs uppercase font-mono tracking-wider">
        <span className="text-muted-foreground font-semibold">{label}</span>
        <span className={cn("font-bold", value >= 80 ? "text-primary" : "text-white")}>{value}</span>
      </div>
      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
        <motion.div 
          className={cn("h-full rounded-full transition-all duration-1000 ease-out", barColor)}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
