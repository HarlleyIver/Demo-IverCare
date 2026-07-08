import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  hero = false,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  hero?: boolean;
}) {
  return (
    <Card
      className={cn(
        "gap-0 p-5",
        hero &&
          "border-0 bg-gradient-to-br from-[#9d174d] to-[#db2777] text-white shadow-md",
      )}
    >
      <div className="flex items-center justify-between">
        <p className={cn("text-xs font-semibold", hero ? "text-white/80" : "text-muted-foreground")}>
          {label}
        </p>
        <Icon className={cn("size-4", hero ? "text-white/70" : "text-primary")} />
      </div>
      <p className="mt-2 text-[26px] leading-none font-extrabold tracking-tight">{value}</p>
      {sub && (
        <p className={cn("mt-2 text-xs font-medium", hero ? "text-white/75" : "text-muted-foreground")}>
          {sub}
        </p>
      )}
    </Card>
  );
}
