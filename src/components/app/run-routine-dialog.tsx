"use client";

import { useMemo, useState } from "react";
import { CheckCheck, Clock, Play, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useDemo, useDemoState } from "@/lib/store";
import { brl, firstName, todayISO } from "@/lib/format";
import { PatientAvatar } from "./patient-avatar";

export function RunRoutineDialog() {
  const { runRoutine } = useDemo();
  const state = useDemoState();
  const [open, setOpen] = useState(false);

  const running = state.routine.phase === "sending" || state.routine.phase === "waiting";
  const pendentesHoje = state.reminders.filter(
    (r) => r.status === "agendado" && r.dueDate <= todayISO(),
  ).length;

  const rows = useMemo(
    () =>
      state.routine.currentRun
        .map((id) => state.reminders.find((r) => r.id === id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
        .map((r) => {
          const patient = state.patients.find((p) => p.id === r.patientId)!;
          const type = state.types.find((t) => t.id === r.typeId)!;
          const reply = state.messages.find(
            (m) => m.reminderId === r.id && m.direction === "in",
          );
          return { reminder: r, patient, type, reply };
        }),
    [state],
  );

  const enviadas = rows.filter((x) => x.reminder.status !== "agendado").length;
  const respostas = rows.filter((x) => x.reply).length;
  const recuperado = rows.reduce(
    (acc, x) => acc + (x.reminder.status === "convertido" ? (x.reminder.valor ?? 0) : 0),
    0,
  );

  function start() {
    setOpen(true);
    if (!running) runRoutine();
  }

  return (
    <>
      <Button onClick={start} className="h-9 px-4 font-semibold shadow-sm">
        <Play className="size-4" />
        Executar rotina
        {pendentesHoje > 0 && (
          <span className="ml-1 rounded-full bg-white/20 px-1.5 text-xs font-bold">
            {pendentesHoje}
          </span>
        )}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg" showCloseButton>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-extrabold">
              <Sparkles className="size-5 text-primary" />
              Rotina diária de retornos
            </DialogTitle>
            <DialogDescription>
              O IverCare verifica quem precisa de contato hoje e envia as mensagens
              automaticamente — todos os dias, sem depender de ninguém lembrar.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {rows.length === 0 && (
              <p className="rounded-lg bg-muted p-4 text-center text-sm text-muted-foreground">
                Nenhum retorno pendente para hoje. Tudo em dia ✅
              </p>
            )}
            {rows.map(({ reminder, patient, type, reply }) => (
              <div
                key={reminder.id}
                className="rounded-xl border border-border bg-card p-3 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <PatientAvatar nome={patient.nome} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{patient.nome}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {type.nome} · {reminder.ruleLabel}
                    </p>
                  </div>
                  {reminder.status === "agendado" && (
                    <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                      <Clock className="size-3.5" /> Na fila
                    </span>
                  )}
                  {reminder.status === "enviado" && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-sky-600">
                      <CheckCheck className="size-4" /> Enviada
                    </span>
                  )}
                  {reminder.status === "respondido" && (
                    <span className="text-xs font-semibold text-amber-600">Respondeu 💬</span>
                  )}
                  {reminder.status === "convertido" && (
                    <span className="text-xs font-bold text-emerald-600">
                      +{brl(reminder.valor ?? 0)}
                    </span>
                  )}
                </div>
                {reply && (
                  <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-xs text-foreground/80">
                    <span className="font-semibold">{firstName(patient.nome)}:</span> {reply.body}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground">
            {state.routine.phase === "done" ? "Rotina concluída · " : ""}
            {enviadas} enviada{enviadas === 1 ? "" : "s"} · {respostas} resposta
            {respostas === 1 ? "" : "s"} ·{" "}
            <span className="font-extrabold">{brl(recuperado)} recuperados</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
