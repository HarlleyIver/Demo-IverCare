"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { CheckCheck, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo, useDemoState } from "@/lib/store";
import { brl, firstName, formatDateTime } from "@/lib/format";
import { PatientAvatar } from "@/components/app/patient-avatar";
import { cn } from "@/lib/utils";

export default function MensagensPage() {
  const state = useDemoState();
  const { simulateReply, convert, sendMessage } = useDemo();
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const fimRef = useRef<HTMLDivElement>(null);

  const conversas = useMemo(() => {
    const porPaciente = new Map<string, typeof state.messages>();
    for (const msg of state.messages) {
      porPaciente.set(msg.patientId, [...(porPaciente.get(msg.patientId) ?? []), msg]);
    }
    return [...porPaciente.entries()]
      .map(([patientId, msgs]) => ({
        patient: state.patients.find((p) => p.id === patientId)!,
        msgs: msgs.sort((a, b) => a.at - b.at),
        ultima: msgs[msgs.length - 1],
      }))
      .sort((a, b) => b.ultima.at - a.ultima.at);
  }, [state]);

  const ativa = conversas.find((c) => c.patient.id === selecionado) ?? conversas[0];

  const aguardandoResposta = ativa
    ? state.reminders.find((r) => r.patientId === ativa.patient.id && r.status === "enviado")
    : undefined;
  const respondeuSemConverter = ativa
    ? state.reminders.find((r) => r.patientId === ativa.patient.id && r.status === "respondido")
    : undefined;
  const tipoDe = (typeId: string) => state.types.find((t) => t.id === typeId);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ativa?.msgs.length]);

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!texto.trim() || !ativa) return;
    sendMessage(ativa.patient.id, texto.trim());
    setTexto("");
  }

  return (
    <div className="flex h-[calc(100vh-8.5rem)] overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex w-80 shrink-0 flex-col border-r border-border">
        <div className="border-b border-border px-4 py-3">
          <p className="text-sm font-bold">Conversas</p>
          <p className="text-xs text-muted-foreground">
            WhatsApp simulado · {conversas.length} pacientes
          </p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversas.map(({ patient, ultima }) => (
            <button
              key={patient.id}
              onClick={() => setSelecionado(patient.id)}
              className={cn(
                "flex w-full items-center gap-3 border-b border-border/60 px-4 py-3 text-left transition-colors hover:bg-muted",
                ativa?.patient.id === patient.id && "bg-accent/60",
              )}
            >
              <PatientAvatar nome={patient.nome} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{patient.nome}</p>
                  <p className="shrink-0 text-[10px] text-muted-foreground">
                    {formatDateTime(ultima.at)}
                  </p>
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {ultima.direction === "out" && "Você: "}
                  {ultima.body}
                </p>
              </div>
              {ultima.direction === "in" && (
                <span className="size-2 shrink-0 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </div>
      </div>

      {ativa ? (
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <PatientAvatar nome={ativa.patient.nome} />
            <div className="flex-1">
              <p className="text-sm font-bold">{ativa.patient.nome}</p>
              <p className="text-xs text-muted-foreground">{ativa.patient.telefone}</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-100">
              WhatsApp · simulado
            </span>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto bg-[#f0ebe3] p-4">
            {ativa.msgs.map((msg) => (
              <div
                key={msg.id}
                className={cn("flex", msg.direction === "out" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[75%] rounded-xl px-3 py-2 text-sm shadow-sm",
                    msg.direction === "out"
                      ? "rounded-br-sm bg-[#d9fdd3]"
                      : "rounded-bl-sm bg-white",
                  )}
                >
                  <p className="whitespace-pre-wrap">{msg.body}</p>
                  <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-black/40">
                    {formatDateTime(msg.at)}
                    {msg.direction === "out" && <CheckCheck className="size-3 text-sky-500" />}
                  </p>
                </div>
              </div>
            ))}
            <div ref={fimRef} />
          </div>

          {(aguardandoResposta || respondeuSemConverter) && (
            <div className="flex flex-wrap items-center gap-2 border-t border-border bg-muted/60 px-4 py-2">
              {aguardandoResposta && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs font-semibold"
                  onClick={() =>
                    simulateReply(
                      aguardandoResposta.id,
                      "Oi! Vi sua mensagem sim 😊 Pode me passar os horários?",
                    )
                  }
                >
                  💬 Simular resposta da paciente
                </Button>
              )}
              {respondeuSemConverter && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs font-semibold text-emerald-700"
                  onClick={() => convert(respondeuSemConverter.id)}
                >
                  ✅ Confirmar agendamento (+
                  {brl(tipoDe(respondeuSemConverter.typeId)?.preco ?? 0)})
                </Button>
              )}
            </div>
          )}

          <form onSubmit={enviar} className="flex items-center gap-2 border-t border-border p-3">
            <Input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={`Mensagem para ${firstName(ativa.patient.nome)}…`}
              className="h-10"
            />
            <Button type="submit" size="icon-lg" className="shrink-0" aria-label="Enviar">
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-muted-foreground">
          <MessageCircle className="size-8" />
          <p className="text-sm">Nenhuma conversa ainda.</p>
        </div>
      )}
    </div>
  );
}
