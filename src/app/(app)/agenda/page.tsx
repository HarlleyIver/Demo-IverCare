"use client";

import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDemo, useDemoState } from "@/lib/store";
import { brl, daysFromToday, formatDateShort, relativeDueLabel } from "@/lib/format";
import { PageHeader } from "@/components/app/page-header";
import { PatientAvatar } from "@/components/app/patient-avatar";
import { StatusBadge } from "@/components/app/status-badge";
import { Reminder } from "@/lib/types";

export default function AgendaPage() {
  const state = useDemoState();
  const { convert } = useDemo();

  const grupos = useMemo(() => {
    const ativos = state.reminders
      .filter((r) => r.status !== "convertido" && r.status !== "perdido")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    const bucket = (r: Reminder) => {
      const d = daysFromToday(r.dueDate);
      if (d < 0) return "Atrasados";
      if (d === 0) return "Hoje";
      if (d === 1) return "Amanhã";
      if (d <= 7) return "Próximos 7 dias";
      return "Mais adiante";
    };

    const map = new Map<string, Reminder[]>();
    for (const r of ativos) {
      const b = bucket(r);
      map.set(b, [...(map.get(b) ?? []), r]);
    }
    const ordem = ["Atrasados", "Hoje", "Amanhã", "Próximos 7 dias", "Mais adiante"];
    return ordem.filter((o) => map.has(o)).map((o) => ({ titulo: o, items: map.get(o)! }));
  }, [state]);

  const nome = (id: string) => state.patients.find((p) => p.id === id)?.nome ?? "";
  const tipoDe = (id: string) => state.types.find((t) => t.id === id);

  return (
    <div>
      <PageHeader
        title="Agenda de retornos"
        description="Tudo que o IverCare está acompanhando — quem contatar, quando e o que aconteceu."
      />

      <div className="space-y-6">
        {grupos.map(({ titulo, items }) => (
          <div key={titulo}>
            <h2 className="mb-2 text-sm font-bold text-muted-foreground uppercase">{titulo}</h2>
            <Card>
              <CardContent className="divide-y divide-border p-0">
                {items.map((r) => {
                  const type = tipoDe(r.typeId);
                  return (
                    <div key={r.id} className="flex items-center gap-4 px-4 py-3">
                      <div className="w-16 shrink-0 text-center">
                        <p className="text-sm font-extrabold">{formatDateShort(r.dueDate)}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {relativeDueLabel(r.dueDate)}
                        </p>
                      </div>
                      <PatientAvatar nome={nome(r.patientId)} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{nome(r.patientId)}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {type?.nome} · {r.ruleLabel}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                      {r.status === "respondido" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs font-semibold text-emerald-700"
                          onClick={() => convert(r.id)}
                        >
                          Confirmar agendamento (+{brl(type?.preco ?? 0)})
                        </Button>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
