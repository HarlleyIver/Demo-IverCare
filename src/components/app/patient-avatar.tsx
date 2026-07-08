import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PatientAvatar({ nome, className }: { nome: string; className?: string }) {
  return (
    <Avatar className={cn("size-9", className)}>
      <AvatarFallback className="bg-accent text-xs font-bold text-accent-foreground">
        {initials(nome)}
      </AvatarFallback>
    </Avatar>
  );
}
