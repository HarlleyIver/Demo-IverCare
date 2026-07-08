"use client";

import { FormEvent, useMemo, useState } from "react";
import { Phone, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDemo, useDemoState } from "@/lib/store";
import { brl, formatDate, relativeDueLabel } from "@/lib/format";
import { PageHeader } from "@/components/app/page-header";
import { PatientAvatar } from "@/components/app/patient-avatar";
import { StatusBadge } from "@/components/app/status-badge";

export default function PacientesPage() {
  const state = useDemoState();
  const { addPatient } = useDemo();
  const [busca, setBusca] = useState("");
  const [selecionada, setSelecionada] = useState<string | null>(null);
  const [novaAberta, setNovaAberta] = useState(false);

  const linhas = useMemo(() => {
    return state.patients
      .filter((p) => p.nome.toLowerCase().includes(busca.toLowerCase()))
      .map((p) => {
        const procs = state.procedures
          .filter((x) => x.patientId === p.id)
          .sort((a, b) => b.data.localeCompare(a.data));
        const ultimo = procs[0];
        const proximo = state.reminders
          .filter((r) => r.patientId === p.id && r.status === "agendado")
          .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
        return { p, ultimo, proximo, totalProcs: procs.length };
      })
      .sort((a, b) => a.p.nome.localeCompare(b.p.nome));
  }, [state, busca]);

  const detalhe = selecionada ? state.patients.find((p) => p.id === selecionada) : null;
  const tipoNome = (id: string) => state.types.find((t) => t.id === id)?.nome ?? "";

  function criarPaciente(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const nome = String(data.get("nome") ?? "").trim();
    const fone = String(data.get("telefone") ?? "").trim();
    if (!nome) return;
    addPatient(nome, fone || "(11) 90000-0000");
    setNovaAberta(false);
  }

  return (
    <div>
      <PageHeader
        title="Pacientes"
        description={`${state.patients.length} pacientes na base — cada uma com seus retornos acompanhados automaticamente.`}
      >
        <Button onClick={() => setNovaAberta(true)} className="font-semibold">
          <Plus className="size-4" /> Nova paciente
        </Button>
      </PageHeader>

      <div className="relative mb-4 max-w-sm">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar paciente…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="h-10 pl-9"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Paciente</TableHead>
                <TableHead>Último procedimento</TableHead>
                <TableHead>Próximo retorno</TableHead>
                <TableHead className="text-right">Procedimentos</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {linhas.map(({ p, ultimo, proximo, totalProcs }) => (
                <TableRow
                  key={p.id}
                  className="cursor-pointer"
                  onClick={() => setSelecionada(p.id)}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <PatientAvatar nome={p.nome} />
                      <div>
                        <p className="font-semibold">{p.nome}</p>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="size-3" /> {p.telefone}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {ultimo ? (
                      <>
                        <p className="text-sm font-medium">{tipoNome(ultimo.typeId)}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(ultimo.data)}</p>
                      </>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {proximo ? (
                      <>
                        <p className="text-sm font-medium">{relativeDueLabel(proximo.dueDate)}</p>
                        <p className="text-xs text-muted-foreground">{proximo.ruleLabel}</p>
                      </>
                    ) : (
                      <span className="text-xs text-muted-foreground">Nenhum agendado</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-semibold">{totalProcs}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={Boolean(detalhe)} onOpenChange={(open) => !open && setSelecionada(null)}>
        <DialogContent className="sm:max-w-lg">
          {detalhe && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <PatientAvatar nome={detalhe.nome} className="size-11" />
                  <div>
                    <DialogTitle className="text-lg font-extrabold">{detalhe.nome}</DialogTitle>
                    <DialogDescription>
                      {detalhe.telefone} · cliente desde {formatDate(detalhe.desde)}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <Tabs defaultValue="retornos">
                <TabsList className="w-full">
                  <TabsTrigger value="retornos" className="flex-1">
                    Retornos
                  </TabsTrigger>
                  <TabsTrigger value="historico" className="flex-1">
                    Procedimentos
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="retornos" className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                  {state.reminders
                    .filter((r) => r.patientId === detalhe.id)
                    .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
                    .map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between rounded-lg border border-border p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold">
                            {tipoNome(r.typeId)} · {r.ruleLabel}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(r.dueDate)} ({relativeDueLabel(r.dueDate)})
                          </p>
                        </div>
                        <StatusBadge status={r.status} />
                      </div>
                    ))}
                </TabsContent>
                <TabsContent value="historico" className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                  {state.procedures
                    .filter((x) => x.patientId === detalhe.id)
                    .sort((a, b) => b.data.localeCompare(a.data))
                    .map((x) => (
                      <div
                        key={x.id}
                        className="flex items-center justify-between rounded-lg border border-border p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold">{tipoNome(x.typeId)}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(x.data)}</p>
                        </div>
                        <p className="text-sm font-bold">{brl(x.valor)}</p>
                      </div>
                    ))}
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={novaAberta} onOpenChange={setNovaAberta}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-extrabold">Nova paciente</DialogTitle>
            <DialogDescription>
              Cadastro rápido — leva menos de 15 segundos.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={criarPaciente} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="nome">Nome completo</Label>
              <Input id="nome" name="nome" placeholder="Maria da Silva" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="telefone">WhatsApp</Label>
              <Input id="telefone" name="telefone" placeholder="(11) 90000-0000" />
            </div>
            <DialogFooter className="border-0 bg-transparent p-0 sm:mx-0 sm:mb-0">
              <Button type="submit" className="w-full font-semibold">
                Cadastrar paciente
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
