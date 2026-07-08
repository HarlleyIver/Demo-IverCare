"use client";

import { FormEvent, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDemo, useDemoState } from "@/lib/store";
import { brl, formatDate, relativeDueLabel, todayISO } from "@/lib/format";
import { PageHeader } from "@/components/app/page-header";
import { PatientAvatar } from "@/components/app/patient-avatar";

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default function ProcedimentosPage() {
  const state = useDemoState();
  const { registerProcedure } = useDemo();
  const [aberto, setAberto] = useState(false);
  const [typeId, setTypeId] = useState(state.types[0]?.id ?? "");
  const [valor, setValor] = useState(String(state.types[0]?.preco ?? ""));

  const linhas = useMemo(
    () =>
      [...state.procedures]
        .sort((a, b) => b.data.localeCompare(a.data))
        .map((proc) => {
          const patient = state.patients.find((p) => p.id === proc.patientId)!;
          const type = state.types.find((t) => t.id === proc.typeId)!;
          const retornos = state.reminders.filter((r) => r.procedureId === proc.id);
          const proximo = retornos
            .filter((r) => r.status === "agendado")
            .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
          return { proc, patient, type, retornos, proximo };
        }),
    [state],
  );

  function escolherTipo(id: string) {
    setTypeId(id);
    const t = state.types.find((x) => x.id === id);
    if (t) setValor(String(t.preco));
  }

  function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    registerProcedure({
      patientId: String(data.get("paciente")),
      typeId,
      data: String(data.get("data") || todayISO()),
      valor: Number(valor) || 0,
    });
    setAberto(false);
  }

  return (
    <div>
      <PageHeader
        title="Procedimentos"
        description="Registre o procedimento — o IverCare agenda os retornos sozinho."
      >
        <Button onClick={() => setAberto(true)} className="font-semibold">
          <Plus className="size-4" /> Registrar procedimento
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Paciente</TableHead>
                <TableHead>Procedimento</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Retornos gerados</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {linhas.map(({ proc, patient, type, retornos, proximo }) => (
                <TableRow key={proc.id}>
                  <TableCell className="text-sm font-medium whitespace-nowrap">
                    {formatDate(proc.data)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <PatientAvatar nome={patient.nome} className="size-8" />
                      <span className="font-semibold">{patient.nome}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{type.nome}</TableCell>
                  <TableCell className="font-semibold">{brl(proc.valor)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge className="border-0 bg-accent font-bold text-accent-foreground">
                        {retornos.length}
                      </Badge>
                      {proximo && (
                        <span className="text-xs text-muted-foreground">
                          próximo: {relativeDueLabel(proximo.dueDate).toLowerCase()}
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-extrabold">Registrar procedimento</DialogTitle>
            <DialogDescription>
              Ao salvar, o IverCare calcula e agenda os retornos automaticamente.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={salvar} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="paciente">Paciente</Label>
              <select id="paciente" name="paciente" className={selectClass} required>
                {[...state.patients]
                  .sort((a, b) => a.nome.localeCompare(b.nome))
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tipo">Procedimento</Label>
              <select
                id="tipo"
                className={selectClass}
                value={typeId}
                onChange={(e) => escolherTipo(e.target.value)}
              >
                {state.types
                  .filter((t) => t.ativo)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nome}
                    </option>
                  ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="data">Data</Label>
                <Input id="data" name="data" type="date" defaultValue={todayISO()} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input
                  id="valor"
                  type="number"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" className="w-full font-semibold">
              Salvar e agendar retornos
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
