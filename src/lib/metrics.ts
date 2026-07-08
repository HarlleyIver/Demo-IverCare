import { DemoState, Reminder } from "./types";
import { addDays, monthLabel, todayISO } from "./format";

export interface MonthPoint {
  key: string;
  label: string;
  valor: number;
  recuperados: number;
}

export interface Metrics {
  totalPacientes: number;
  aguardandoRetorno: number;
  enviadasHoje: number;
  respondidasHoje: number;
  recuperados: number;
  valorRecuperado: number;
  taxaResposta: number;
  taxaConversao: number;
  retornosHoje: Reminder[];
  retornosAmanha: Reminder[];
  pendentes: Reminder[];
  topProcedimentos: Array<{ typeId: string; nome: string; total: number }>;
  evolucao: MonthPoint[];
}

function isSameLocalDay(ms: number, iso: string): boolean {
  const d = new Date(ms);
  const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return local === iso;
}

export function computeMetrics(s: DemoState): Metrics {
  const today = todayISO();
  const tomorrow = addDays(today, 1);

  const enviados = s.reminders.filter((r) => r.status !== "agendado");
  const respondidos = s.reminders.filter(
    (r) => r.status === "respondido" || r.status === "convertido",
  );
  const convertidos = s.reminders.filter((r) => r.status === "convertido");

  const pendentes = s.reminders
    .filter((r) => r.status === "agendado")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const evolucao: MonthPoint[] = [];
  for (let i = 5; i >= 0; i--) {
    const ref = new Date(`${today}T12:00:00`);
    ref.setMonth(ref.getMonth() - i);
    const key = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, "0")}`;
    const doMes = convertidos.filter((r) => r.convertedAt?.startsWith(key));
    evolucao.push({
      key,
      label: monthLabel(`${key}-15`),
      valor: doMes.reduce((acc, r) => acc + (r.valor ?? 0), 0),
      recuperados: doMes.length,
    });
  }

  const countByType = new Map<string, number>();
  for (const p of s.procedures) {
    countByType.set(p.typeId, (countByType.get(p.typeId) ?? 0) + 1);
  }
  const topProcedimentos = [...countByType.entries()]
    .map(([typeId, total]) => ({
      typeId,
      nome: s.types.find((t) => t.id === typeId)?.nome ?? typeId,
      total,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  return {
    totalPacientes: s.patients.length,
    aguardandoRetorno: new Set(pendentes.map((r) => r.patientId)).size,
    enviadasHoje: s.messages.filter((m) => m.direction === "out" && isSameLocalDay(m.at, today)).length,
    respondidasHoje: s.messages.filter((m) => m.direction === "in" && isSameLocalDay(m.at, today)).length,
    recuperados: convertidos.length,
    valorRecuperado: convertidos.reduce((acc, r) => acc + (r.valor ?? 0), 0),
    taxaResposta: enviados.length ? respondidos.length / enviados.length : 0,
    taxaConversao: enviados.length ? convertidos.length / enviados.length : 0,
    retornosHoje: s.reminders.filter((r) => r.dueDate === today),
    retornosAmanha: s.reminders.filter((r) => r.dueDate === tomorrow),
    pendentes,
    topProcedimentos,
    evolucao,
  };
}
