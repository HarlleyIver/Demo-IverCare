import {
  DemoState,
  Patient,
  Procedure,
  ProcedureType,
  Reminder,
  ReminderStatus,
  ScriptedReply,
} from "./types";
import { addDays, firstName, localDateISO } from "./format";

/**
 * Seed determinístico gerado em relação a "hoje": os retornos do dia vencem
 * sempre no dia em que a demo é aberta, então a apresentação funciona em
 * qualquer data sem tocar nos dados.
 */

const CLINIC = {
  nome: "Estética Daiana Maia Ressutti",
  nomeCurto: "Estética Daiana Maia",
  responsavel: "Daiana Maia Ressutti",
  telefone: "(11) 97744-3210",
  endereco: "São Paulo · SP",
  horario: "Seg a Sáb · 9h às 19h",
};

function buildTypes(): ProcedureType[] {
  const t = (
    id: string,
    nome: string,
    preco: number,
    regras: Array<[dias: number, label: string, mensagem: string, recorrente?: boolean]>,
  ): ProcedureType => ({
    id,
    nome,
    preco,
    ativo: true,
    regras: regras.map(([dias, label, mensagem, recorrente]) => ({
      id: `${id}-${dias}`,
      dias,
      label,
      mensagem,
      recorrente: recorrente ?? false,
      ativo: true,
    })),
  });

  return [
    t("limpeza-pele", "Limpeza de pele", 180, [
      [30, "Acompanhamento", "Oi {{nome}}! Aqui é da {{clinica}} 😊 Como está sua pele depois da limpeza? Se precisar de qualquer orientação, estou por aqui!"],
      [90, "Nova sessão", "Oi {{nome}}, tudo bem? Já faz 3 meses da sua última limpeza de pele — o momento ideal pra manter o cuidado em dia. Quer agendar uma nova sessão? 💆‍♀️"],
    ]),
    t("botox", "Toxina botulínica (Botox)", 1100, [
      [15, "Avaliação de retoque", "Oi {{nome}}! Faz 15 dias da sua aplicação de botox 💕 Como está o resultado? Quer agendar uma avaliação de retoque sem custo?"],
      [120, "Nova aplicação", "Oi {{nome}}, tudo bem? Já se passaram 4 meses da sua aplicação de botox — é o momento certo pra manter o resultado bonito e natural. Vamos agendar sua nova sessão? ✨"],
    ]),
    t("preenchimento", "Preenchimento labial", 1400, [
      [15, "Acompanhamento", "Oi {{nome}}! Como estão os lábios depois do preenchimento? 💋 Qualquer dúvida me chama, tá?"],
      [180, "Manutenção", "Oi {{nome}}! Já faz 6 meses do seu preenchimento labial. Que tal agendar uma avaliação pra manter o resultado perfeito?"],
    ]),
    t("harmonizacao", "Harmonização facial", 2800, [
      [15, "Avaliação de resultado", "Oi {{nome}}! Faz 15 dias da sua harmonização ✨ Como você está se sentindo com o resultado? Quer agendar uma avaliação?"],
      [120, "Acompanhamento", "Oi {{nome}}, tudo bem? Passando pra saber como está o resultado da sua harmonização. Quer agendar uma avaliação de acompanhamento?"],
      [180, "Manutenção", "Oi {{nome}}! Já faz 6 meses da sua harmonização facial — hora de avaliar a manutenção pra manter tudo em dia 😍 Vamos agendar?"],
    ]),
    t("bioestimulador", "Bioestimulador de colágeno", 1900, [
      [30, "Acompanhamento", "Oi {{nome}}! Como está a pele um mês depois do bioestimulador? Os resultados vão ficando cada vez melhores 😊"],
      [90, "Nova sessão", "Oi {{nome}}, tudo bem? Chegou a hora da sua próxima sessão de bioestimulador pra potencializar o resultado. Quer agendar? ✨"],
    ]),
    t("microagulhamento", "Microagulhamento", 320, [
      [30, "Próxima sessão", "Oi {{nome}}! Já faz 1 mês do seu microagulhamento — hora da próxima sessão do protocolo. Quer agendar? 😊", true],
    ]),
    t("peeling", "Peeling químico", 260, [
      [21, "Próxima sessão", "Oi {{nome}}! Sua pele já está pronta pra próxima sessão de peeling. Vamos agendar? ✨"],
      [180, "Revisão", "Oi {{nome}}, tudo bem? Faz 6 meses do seu protocolo de peeling. Que tal uma avaliação pra manter a pele renovada?"],
    ]),
    t("criolipolise", "Criolipólise", 600, [
      [45, "Avaliação de resultado", "Oi {{nome}}! Já se passaram 45 dias da sua criolipólise — é agora que o resultado aparece 🙌 Vamos agendar sua avaliação?"],
    ]),
    t("laser", "Depilação a laser", 220, [
      [30, "Próxima sessão", "Oi {{nome}}! Sua próxima sessão de depilação a laser já pode ser agendada. Vamos manter o protocolo em dia? 😊", true],
    ]),
    t("drenagem", "Drenagem linfática", 150, [
      [15, "Nova sessão", "Oi {{nome}}! Que tal agendar sua próxima drenagem pra manter os resultados? 💆‍♀️", true],
    ]),
  ];
}

const PATIENT_SEED: Array<[nome: string, fone: string]> = [
  ["Mariana Alves", "(11) 98214-7731"],
  ["Camila Ferreira", "(11) 97632-1148"],
  ["Juliana Santos", "(11) 99518-2260"],
  ["Patrícia Lima", "(11) 98877-4092"],
  ["Fernanda Costa", "(11) 97315-8823"],
  ["Beatriz Rocha", "(11) 99106-3374"],
  ["Larissa Mendes", "(11) 98441-9057"],
  ["Aline Souza", "(11) 97728-6615"],
  ["Renata Oliveira", "(11) 99263-4480"],
  ["Vanessa Martins", "(11) 98052-7191"],
  ["Carla Ribeiro", "(11) 97894-2236"],
  ["Tatiane Barros", "(11) 99671-0853"],
  ["Priscila Nunes", "(11) 98325-6647"],
  ["Amanda Cardoso", "(11) 97583-1970"],
  ["Débora Freitas", "(11) 99148-5521"],
  ["Luciana Pires", "(11) 98736-9014"],
  ["Gabriela Ramos", "(11) 97460-2385"],
  ["Simone Duarte", "(11) 99812-6608"],
  ["Roberta Teixeira", "(11) 98590-3742"],
  ["Rodrigo Carvalho", "(11) 97207-8156"],
];

/**
 * Roteiro do histórico. `outcomes` alinha com as regras do tipo, na ordem:
 *  c = convertido · r = respondeu (sem converter) · s = enviado sem resposta
 *  p = perdido · a = agendado (pendente — é o que a rotina dispara)
 * Regras com vencimento futuro viram "agendado" automaticamente.
 */
type Outcome = "c" | "r" | "s" | "p" | "a";

const HISTORY: Array<[patient: number, type: string, daysAgo: number, outcomes: Outcome[]]> = [
  // ── Vencem HOJE (a rotina dispara ao vivo na apresentação) ──
  [0, "botox", 120, ["r", "a"]],
  [1, "limpeza-pele", 90, ["r", "a"]],
  [2, "harmonizacao", 180, ["r", "s", "a"]],
  [3, "bioestimulador", 90, ["r", "a"]],
  [4, "preenchimento", 180, ["r", "a"]],
  [5, "criolipolise", 45, ["a"]],
  // ── Vencem AMANHÃ ──
  [6, "botox", 14, ["a"]],
  [7, "peeling", 179, ["r", "a"]],
  [8, "laser", 29, ["a"]],
  [9, "limpeza-pele", 29, ["a"]],
  // ── Próximos dias (agenda de retornos) ──
  [10, "botox", 117, ["r", "a"]],
  [11, "microagulhamento", 25, ["a"]],
  [12, "preenchimento", 12, ["a"]],
  [13, "drenagem", 13, ["a"]],
  // ── Histórico dos últimos meses (alimenta gráfico e indicadores) ──
  [14, "botox", 260, ["s", "c"]],
  [15, "limpeza-pele", 230, ["p", "c"]],
  [16, "harmonizacao", 300, ["r", "s", "c"]],
  [17, "criolipolise", 155, ["c"]],
  [18, "bioestimulador", 175, ["r", "c"]],
  [19, "botox", 210, ["s", "c"]],
  [0, "limpeza-pele", 200, ["p", "c"]],
  [1, "peeling", 100, ["c", "s"]],
  [2, "drenagem", 60, ["c"]],
  [3, "laser", 75, ["c"]],
  [6, "limpeza-pele", 120, ["r", "c"]],
  [10, "criolipolise", 105, ["c"]],
  [12, "botox", 160, ["r", "c"]],
  [14, "limpeza-pele", 75, ["c", "a"]],
  [15, "harmonizacao", 135, ["r", "c", "a"]],
  [17, "botox", 135, ["s", "c"]],
  [18, "peeling", 25, ["c", "a"]],
  [19, "laser", 34, ["c"]],
  [16, "microagulhamento", 33, ["c"]],
  [13, "preenchimento", 195, ["s", "c"]],
  [11, "limpeza-pele", 55, ["c", "a"]],
  [9, "botox", 250, ["r", "c"]],
  [4, "drenagem", 40, ["c"]],
  [5, "limpeza-pele", 130, ["s", "c"]],
  [7, "laser", 65, ["c"]],
  [8, "bioestimulador", 120, ["r", "c"]],
];

/** Respostas roteirizadas da rotina de hoje — sempre as mesmas, pra ensaiar. */
const TODAY_SCRIPT: Array<[patient: number, kind: "positive" | "later" | "none", body: string, delayMs: number]> = [
  [0, "positive", "Oii! Verdade, já tava sentindo falta 😄 Pode agendar sim!", 2600],
  [1, "positive", "Oi Dai! Quero sim 💕 Tem horário na quinta?", 4200],
  [2, "positive", "Adorei o lembrete! Vamos marcar a avaliação sim ✨", 6200],
  [3, "later", "Oi! Esse mês tá corrido, me chama de novo em agosto? 🙏", 5200],
  [4, "none", "", 0],
  [5, "positive", "Quero ver o resultado! Pode marcar 🙌", 7600],
];

export function renderTemplate(template: string, nome: string, clinica: string): string {
  return template
    .replaceAll("{{nome}}", firstName(nome))
    .replaceAll("{{clinica}}", clinica);
}

function msAt(dateISO: string, hour: number, minute: number): number {
  return new Date(`${dateISO}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`).getTime();
}

export function buildSeed(now: Date): DemoState {
  const today = localDateISO(now);
  const dAgo = (n: number) => addDays(today, -n);

  const types = buildTypes();
  const typeById = new Map(types.map((t) => [t.id, t]));

  const patients: Patient[] = PATIENT_SEED.map(([nome, telefone], i) => ({
    id: `pat-${i}`,
    nome,
    telefone,
    desde: dAgo(320),
  }));

  const procedures: Procedure[] = [];
  const reminders: Reminder[] = [];
  const messages: DemoState["messages"] = [];
  const scriptedReplies: ScriptedReply[] = [];

  const statusByOutcome: Record<Outcome, ReminderStatus> = {
    c: "convertido",
    r: "respondido",
    s: "enviado",
    p: "perdido",
    a: "agendado",
  };

  HISTORY.forEach(([patIdx, typeId, daysAgo, outcomes], hIdx) => {
    const type = typeById.get(typeId)!;
    const patient = patients[patIdx];
    const procId = `proc-${hIdx}`;
    const procDate = dAgo(daysAgo);
    procedures.push({
      id: procId,
      patientId: patient.id,
      typeId,
      data: procDate,
      valor: type.preco,
    });
    if (procDate < patient.desde) patient.desde = procDate;

    type.regras.forEach((regra, rIdx) => {
      const dueDate = addDays(procDate, regra.dias);
      const remId = `rem-${hIdx}-${rIdx}`;
      const isFuture = dueDate > today;
      const outcome: Outcome = isFuture ? "a" : (outcomes[rIdx] ?? "a");
      const status = statusByOutcome[outcome];

      const reminder: Reminder = {
        id: remId,
        procedureId: procId,
        patientId: patient.id,
        typeId,
        ruleId: regra.id,
        ruleLabel: regra.label,
        dueDate,
        status,
      };

      if (status !== "agendado") {
        reminder.sentAt = msAt(dueDate, 9, 2 + ((hIdx + rIdx) % 7));
        messages.push({
          id: `msg-out-${remId}`,
          patientId: patient.id,
          direction: "out",
          body: renderTemplate(regra.mensagem, patient.nome, CLINIC.nomeCurto),
          at: reminder.sentAt,
          reminderId: remId,
        });
      }
      if (status === "respondido" || status === "convertido") {
        reminder.repliedAt = reminder.sentAt! + (35 + ((hIdx * 13) % 90)) * 60_000;
        messages.push({
          id: `msg-in-${remId}`,
          patientId: patient.id,
          direction: "in",
          body:
            status === "convertido"
              ? "Oi! Pode agendar sim, obrigada pelo lembrete 💕"
              : "Oi! Agora não consigo, mas me chama de novo mais pra frente, tá?",
          at: reminder.repliedAt,
          reminderId: remId,
        });
      }
      if (status === "convertido") {
        reminder.convertedAt = addDays(dueDate, 1) <= today ? addDays(dueDate, 1) : today;
        reminder.valor = type.preco;
      }
      reminders.push(reminder);
    });
  });

  // Liga o roteiro de respostas aos lembretes que vencem hoje
  TODAY_SCRIPT.forEach(([patIdx, kind, body, delayMs]) => {
    const patient = patients[patIdx];
    const reminder = reminders.find(
      (r) => r.patientId === patient.id && r.status === "agendado" && r.dueDate === today,
    );
    if (reminder) scriptedReplies.push({ reminderId: reminder.id, kind, body, delayMs });
  });

  return {
    clinic: CLINIC,
    patients,
    types,
    procedures,
    reminders,
    messages,
    scriptedReplies,
    routine: { phase: "idle", currentRun: [] },
  };
}
