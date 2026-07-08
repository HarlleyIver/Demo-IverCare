export type ReminderStatus =
  | "agendado"
  | "enviado"
  | "respondido"
  | "convertido"
  | "perdido";

export interface ReminderRule {
  id: string;
  dias: number;
  label: string;
  mensagem: string;
  recorrente: boolean;
  ativo: boolean;
}

export interface ProcedureType {
  id: string;
  nome: string;
  preco: number;
  ativo: boolean;
  regras: ReminderRule[];
}

export interface Patient {
  id: string;
  nome: string;
  telefone: string;
  desde: string;
}

export interface Procedure {
  id: string;
  patientId: string;
  typeId: string;
  data: string;
  valor: number;
}

export interface Reminder {
  id: string;
  procedureId: string;
  patientId: string;
  typeId: string;
  ruleId: string;
  ruleLabel: string;
  dueDate: string;
  status: ReminderStatus;
  sentAt?: number;
  repliedAt?: number;
  convertedAt?: string;
  valor?: number;
}

export interface Message {
  id: string;
  patientId: string;
  direction: "out" | "in";
  body: string;
  at: number;
  reminderId?: string;
}

export type ReplyKind = "positive" | "later" | "none";

export interface ScriptedReply {
  reminderId: string;
  kind: ReplyKind;
  body?: string;
  delayMs: number;
}

export type RoutinePhase = "idle" | "sending" | "waiting" | "done";

export interface RoutineState {
  phase: RoutinePhase;
  currentRun: string[];
  lastRunAt?: number;
}

export interface ClinicProfile {
  nome: string;
  nomeCurto: string;
  responsavel: string;
  telefone: string;
  endereco: string;
  horario: string;
}

export interface DemoState {
  clinic: ClinicProfile;
  patients: Patient[];
  types: ProcedureType[];
  procedures: Procedure[];
  reminders: Reminder[];
  messages: Message[];
  scriptedReplies: ScriptedReply[];
  routine: RoutineState;
}
