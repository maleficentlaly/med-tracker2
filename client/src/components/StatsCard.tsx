import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color?: "primary" | "secondary" | "accent";
}

export function StatsCard({ label, value, icon: Icon, color = "primary" }: StatsCardProps) {
  const colorMap = {
    primary: "bg-primary/10 text-primary border-primary/20",
    secondary: "bg-secondary text-secondary-foreground border-secondary",
    accent: "bg-accent/30 text-accent-foreground border-accent/40"
  };

  return (
    <div className={cn(
      "flex flex-col p-6 rounded-2xl border transition-all duration-300",
      "hover:shadow-lg hover:-translate-y-1",
      colorMap[color]
    )}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold opacity-70 uppercase tracking-wider">{label}</span>
        <div className={cn(
          "p-2 rounded-full",
          color === 'primary' ? 'bg-primary/15 text-primary' : 'bg-background/50'
        )}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="mt-2">
        <span className="text-4xl font-display font-bold tracking-tight">{value}</span>
      </div>
    </div>
  );
}
