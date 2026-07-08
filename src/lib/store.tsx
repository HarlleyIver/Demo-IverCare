"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  ReactNode,
} from "react";
import { toast } from "sonner";
import { DemoState, Message, Procedure, Reminder, ReminderRule } from "./types";
import { buildSeed, renderTemplate } from "./seed";
import { addDays, brl, firstName, todayISO } from "./format";

type Action =
  | { type: "INIT"; state: DemoState }
  | { type: "ROUTINE_START"; ids: string[] }
  | { type: "MARK_SENT"; id: string; at: number }
  | { type: "ROUTINE_WAITING" }
  | { type: "REPLY"; id: string; body: string; at: number }
  | { type: "CONVERT"; id: string }
  | { type: "ROUTINE_DONE" }
  | { type: "REGISTER_PROCEDURE"; patientId: string; typeId: string; data: string; valor: number }
  | { type: "ADD_PATIENT"; nome: string; telefone: string }
  | { type: "UPDATE_RULE"; typeId: string; ruleId: string; patch: Partial<ReminderRule> }
  | { type: "TOGGLE_TYPE"; typeId: string }
  | { type: "SEND_MESSAGE"; patientId: string; body: string };

let seq = 0;
const nextId = (prefix: string) => `${prefix}-live-${++seq}`;

function reducer(state: DemoState | null, action: Action): DemoState | null {
  if (action.type === "INIT") return action.state;
  if (!state) return state;

  switch (action.type) {
    case "ROUTINE_START":
      return { ...state, routine: { phase: "sending", currentRun: action.ids } };

    case "MARK_SENT": {
      const reminder = state.reminders.find((r) => r.id === action.id);
      if (!reminder) return state;
      const patient = state.patients.find((p) => p.id === reminder.patientId)!;
      const type = state.types.find((t) => t.id === reminder.typeId)!;
      const rule = type.regras.find((r) => r.id === reminder.ruleId);
      const body = rule
        ? renderTemplate(rule.mensagem, patient.nome, state.clinic.nomeCurto)
        : `Oi ${firstName(patient.nome)}! Está na hora do seu retorno de ${type.nome}.`;
      const message: Message = {
        id: nextId("msg"),
        patientId: patient.id,
        direction: "out",
        body,
        at: action.at,
        reminderId: reminder.id,
      };
      return {
        ...state,
        messages: [...state.messages, message],
        reminders: state.reminders.map((r) =>
          r.id === action.id ? { ...r, status: "enviado", sentAt: action.at } : r,
        ),
      };
    }

    case "ROUTINE_WAITING":
      return { ...state, routine: { ...state.routine, phase: "waiting" } };

    case "REPLY": {
      const reminder = state.reminders.find((r) => r.id === action.id);
      if (!reminder) return state;
      const message: Message = {
        id: nextId("msg"),
        patientId: reminder.patientId,
        direction: "in",
        body: action.body,
        at: action.at,
        reminderId: reminder.id,
      };
      return {
        ...state,
        messages: [...state.messages, message],
        reminders: state.reminders.map((r) =>
          r.id === action.id ? { ...r, status: "respondido", repliedAt: action.at } : r,
        ),
      };
    }

    case "CONVERT": {
      const reminder = state.reminders.find((r) => r.id === action.id);
      if (!reminder || reminder.status === "convertido") return state;
      const type = state.types.find((t) => t.id === reminder.typeId)!;
      return {
        ...state,
        reminders: state.reminders.map((r) =>
          r.id === action.id
            ? { ...r, status: "convertido", convertedAt: todayISO(), valor: type.preco }
            : r,
        ),
      };
    }

    case "ROUTINE_DONE":
      return { ...state, routine: { ...state.routine, phase: "done", lastRunAt: Date.now() } };

    case "REGISTER_PROCEDURE": {
      const type = state.types.find((t) => t.id === action.typeId);
      const patient = state.patients.find((p) => p.id === action.patientId);
      if (!type || !patient) return state;
      const procedure: Procedure = {
        id: nextId("proc"),
        patientId: action.patientId,
        typeId: action.typeId,
        data: action.data,
        valor: action.valor,
      };
      const novos: Reminder[] = type.regras
        .filter((regra) => regra.ativo)
        .map((regra) => ({
          id: nextId("rem"),
          procedureId: procedure.id,
          patientId: patient.id,
          typeId: type.id,
          ruleId: regra.id,
          ruleLabel: regra.label,
          dueDate: addDays(action.data, regra.dias),
          status: "agendado" as const,
        }))
        .filter((r) => r.dueDate >= todayISO());
      return {
        ...state,
        procedures: [...state.procedures, procedure],
        reminders: [...state.reminders, ...novos],
      };
    }

    case "ADD_PATIENT":
      return {
        ...state,
        patients: [
          ...state.patients,
          { id: nextId("pat"), nome: action.nome, telefone: action.telefone, desde: todayISO() },
        ],
      };

    case "UPDATE_RULE":
      return {
        ...state,
        types: state.types.map((t) =>
          t.id !== action.typeId
            ? t
            : {
                ...t,
                regras: t.regras.map((r) =>
                  r.id === action.ruleId ? { ...r, ...action.patch } : r,
                ),
              },
        ),
      };

    case "TOGGLE_TYPE":
      return {
        ...state,
        types: state.types.map((t) => (t.id === action.typeId ? { ...t, ativo: !t.ativo } : t)),
      };

    case "SEND_MESSAGE":
      return {
        ...state,
        messages: [
          ...state.messages,
          {
            id: nextId("msg"),
            patientId: action.patientId,
            direction: "out",
            body: action.body,
            at: Date.now(),
          },
        ],
      };

    default:
      return state;
  }
}

interface DemoApi {
  state: DemoState | null;
  runRoutine: () => void;
  registerProcedure: (p: { patientId: string; typeId: string; data: string; valor: number }) => void;
  addPatient: (nome: string, telefone: string) => void;
  updateRule: (typeId: string, ruleId: string, patch: Partial<ReminderRule>) => void;
  toggleType: (typeId: string) => void;
  simulateReply: (reminderId: string, body: string) => void;
  convert: (reminderId: string) => void;
  sendMessage: (patientId: string, body: string) => void;
  resetDemo: () => void;
}

const DemoContext = createContext<DemoApi | null>(null);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, null);
  const stateRef = useRef<DemoState | null>(null);
  stateRef.current = state;
  const timeouts = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    dispatch({ type: "INIT", state: buildSeed(new Date()) });
    const pending = timeouts.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const later = useCallback((ms: number, fn: () => void) => {
    timeouts.current.push(setTimeout(fn, ms));
  }, []);

  const runRoutine = useCallback(async () => {
    const s = stateRef.current;
    if (!s || s.routine.phase === "sending" || s.routine.phase === "waiting") return;

    const today = todayISO();
    const due = s.reminders
      .filter((r) => r.status === "agendado" && r.dueDate <= today)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    if (due.length === 0) {
      toast.info("Nenhum retorno pendente para hoje — tudo em dia! ✅");
      return;
    }

    dispatch({ type: "ROUTINE_START", ids: due.map((r) => r.id) });

    for (const r of due) {
      await sleep(1100);
      dispatch({ type: "MARK_SENT", id: r.id, at: Date.now() });
    }
    dispatch({ type: "ROUTINE_WAITING" });

    let maxDelay = 0;
    for (const r of due) {
      const script = s.scriptedReplies.find((x) => x.reminderId === r.id);
      if (!script || script.kind === "none") continue;
      maxDelay = Math.max(maxDelay, script.delayMs);

      later(script.delayMs, () => {
        dispatch({ type: "REPLY", id: r.id, body: script.body ?? "", at: Date.now() });
        const patient = s.patients.find((p) => p.id === r.patientId)!;

        if (script.kind === "positive") {
          later(900, () => {
            dispatch({ type: "CONVERT", id: r.id });
            const type = s.types.find((t) => t.id === r.typeId)!;
            toast.success(`Paciente recuperada: ${firstName(patient.nome)} · +${brl(type.preco)}`, {
              description: `${type.nome} — respondeu e quer agendar`,
            });
          });
        } else {
          toast(`${firstName(patient.nome)} respondeu`, {
            description: "Pediu para ser lembrada mais pra frente",
          });
        }
      });
    }

    later(maxDelay + 1600, () => dispatch({ type: "ROUTINE_DONE" }));
  }, [later]);

  const api: DemoApi = {
    state,
    runRoutine,
    registerProcedure: (p) => {
      const s = stateRef.current;
      const type = s?.types.find((t) => t.id === p.typeId);
      const n = type ? type.regras.filter((r) => r.ativo && addDays(p.data, r.dias) >= todayISO()).length : 0;
      dispatch({ type: "REGISTER_PROCEDURE", ...p });
      toast.success("Procedimento registrado", {
        description: `O IverCare agendou ${n} retorno${n === 1 ? "" : "s"} automaticamente 🎯`,
      });
    },
    addPatient: (nome, telefone) => {
      dispatch({ type: "ADD_PATIENT", nome, telefone });
      toast.success(`Paciente ${firstName(nome)} cadastrada`);
    },
    updateRule: (typeId, ruleId, patch) => dispatch({ type: "UPDATE_RULE", typeId, ruleId, patch }),
    toggleType: (typeId) => dispatch({ type: "TOGGLE_TYPE", typeId }),
    simulateReply: (reminderId, body) =>
      dispatch({ type: "REPLY", id: reminderId, body, at: Date.now() }),
    convert: (reminderId) => {
      const s = stateRef.current;
      const r = s?.reminders.find((x) => x.id === reminderId);
      dispatch({ type: "CONVERT", id: reminderId });
      if (s && r) {
        const type = s.types.find((t) => t.id === r.typeId)!;
        const patient = s.patients.find((p) => p.id === r.patientId)!;
        toast.success(`Paciente recuperada: ${firstName(patient.nome)} · +${brl(type.preco)}`);
      }
    },
    sendMessage: (patientId, body) => dispatch({ type: "SEND_MESSAGE", patientId, body }),
    resetDemo: () => {
      timeouts.current.forEach(clearTimeout);
      timeouts.current = [];
      dispatch({ type: "INIT", state: buildSeed(new Date()) });
      toast.info("Demo reiniciada — dados restaurados");
    },
  };

  return <DemoContext.Provider value={api}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoApi {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo deve ser usado dentro de <DemoProvider>");
  return ctx;
}

/** Para telas renderizadas sob o gate de carregamento — estado garantido. */
export function useDemoState(): DemoState {
  const { state } = useDemo();
  if (!state) throw new Error("useDemoState usado antes do estado inicializar");
  return state;
}
