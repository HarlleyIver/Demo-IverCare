"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  MessageCircle,
  UserCheck,
  Wallet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDemoState } from "@/lib/store";
import { computeMetrics } from "@/lib/metrics";
import { brl, formatDateShort, relativeDueLabel } from "@/lib/format";
import { KpiCard } from "@/components/app/kpi-card";
import { EvolutionChart } from "@/components/app/evolution-chart";
import { StatusBadge } from "@/components/app/status-badge";
import { PatientAvatar } from "@/components/app/patient-avatar";
import { Reminder } from "@/lib/types";

export default function DashboardPage() {
  const state = useDemoState();
  const m = useMemo(() => computeMetrics(state), [state]);

  const mesAtual = m.evolucao[m.evolucao.length - 1];
  const nome = (id: string) => state.patients.find((p) => p.id === id)?.nome ?? "";
  const tipo = (id: string) => state.types.find((t) => t.id === id)?.nome ?? "";

  function MiniList({ items }: { items: Reminder[] }) {
    if (items.length === 0)
      return (
        <p className="rounded-lg bg-muted p-4 text-center text-xs text-muted-foreground">
          Nenhum retorno previsto.
        </p>
      );
    return (
      <div className="space-y-2">
        {items.map((r) => (
          <div key={r.id} className="flex items-center gap-3 rounded-lg border border-border p-2.5">
            <PatientAvatar nome={nome(r.patientId)} className="size-8" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{nome(r.patientId)}</p>
              <p className="truncate text-xs text-muted-foreground">
                {tipo(r.typeId)} · {r.ruleLabel}
              </p>
            </div>
            <StatusBadge status={r.status} className="text-[11px]" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard
          hero
          label="Faturamento recuperado"
          value={brl(m.valorRecuperado)}
          sub={`${brl(mesAtual?.valor ?? 0)} neste mês`}
          icon={Wallet}
        />
        <KpiCard
          label="Pacientes recuperadas"
          value={String(m.recuperados)}
          sub={`Taxa de retorno de ${Math.round(m.taxaConversao * 100)}%`}
          icon={UserCheck}
        />
        <KpiCard
          label="Aguardando retorno"
          value={String(m.aguardandoRetorno)}
          sub={`de ${m.totalPacientes} pacientes ativas`}
          icon={CalendarClock}
        />
        <KpiCard
          label="Mensagens hoje"
          value={String(m.enviadasHoje)}
          sub={`${m.respondidasHoje} respostas recebidas`}
          icon={MessageCircle}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-bold">Receita recuperada por mês</CardTitle>
            <p className="text-xs text-muted-foreground">
              Valor que voltou pra clínica graças aos retornos automáticos
            </p>
          </CardHeader>
          <CardContent>
            <EvolutionChart data={m.evolucao} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold">Retornos previstos</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="hoje">
              <TabsList className="mb-3 w-full">
                <TabsTrigger value="hoje" className="flex-1">
                  Hoje ({m.retornosHoje.length})
                </TabsTrigger>
                <TabsTrigger value="amanha" className="flex-1">
                  Amanhã ({m.retornosAmanha.length})
                </TabsTrigger>
              </TabsList>
              <TabsContent value="hoje">
                <MiniList items={m.retornosHoje} />
              </TabsContent>
              <TabsContent value="amanha">
                <MiniList items={m.retornosAmanha} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold">Procedimentos mais realizados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {m.topProcedimentos.map((p) => {
              const max = m.topProcedimentos[0]?.total ?? 1;
              return (
                <div key={p.typeId}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{p.nome}</span>
                    <span className="text-xs font-semibold text-muted-foreground">{p.total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-accent">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${(p.total / max) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">Pacientes aguardando contato</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Próximos retornos que o IverCare vai disparar
              </p>
            </div>
            <Link
              href="/agenda"
              className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Ver agenda <ArrowRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Paciente</TableHead>
                  <TableHead>Procedimento</TableHead>
                  <TableHead>Retorno</TableHead>
                  <TableHead>Vence</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {m.pendentes.slice(0, 7).map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-semibold">{nome(r.patientId)}</TableCell>
                    <TableCell className="text-muted-foreground">{tipo(r.typeId)}</TableCell>
                    <TableCell className="text-muted-foreground">{r.ruleLabel}</TableCell>
                    <TableCell>
                      <span className="text-xs font-semibold">
                        {relativeDueLabel(r.dueDate)}
                      </span>{" "}
                      <span className="text-xs text-muted-foreground">
                        · {formatDateShort(r.dueDate)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
