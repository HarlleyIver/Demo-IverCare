import { Badge } from "@/components/ui/badge";
import { ReminderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const config: Record<ReminderStatus, { label: string; className: string }> = {
  agendado: { label: "Agendado", className: "bg-secondary text-secondary-foreground" },
  enviado: { label: "Mensagem enviada", className: "bg-sky-50 text-sky-700 ring-1 ring-sky-100" },
  respondido: { label: "Respondeu", className: "bg-amber-50 text-amber-700 ring-1 ring-amber-100" },
  convertido: { label: "Recuperada", className: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100" },
  perdido: { label: "Sem resposta", className: "bg-red-50 text-red-600 ring-1 ring-red-100" },
};

export function StatusBadge({ status, className }: { status: ReminderStatus; className?: string }) {
  const c = config[status];
  return <Badge className={cn("border-0 font-semibold", c.className, className)}>{c.label}</Badge>;
}
