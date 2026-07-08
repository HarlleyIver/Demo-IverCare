"use client";

import { FormEvent, useState } from "react";
import { Pencil, Repeat } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useDemo, useDemoState } from "@/lib/store";
import { brl } from "@/lib/format";
import { PageHeader } from "@/components/app/page-header";
import { ReminderRule } from "@/lib/types";

export default function RegrasPage() {
  const state = useDemoState();
  const { updateRule, toggleType } = useDemo();
  const [editando, setEditando] = useState<{ typeId: string; rule: ReminderRule } | null>(null);

  function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editando) return;
    const data = new FormData(e.currentTarget);
    updateRule(editando.typeId, editando.rule.id, {
      label: String(data.get("label") ?? editando.rule.label),
      dias: Number(data.get("dias")) || editando.rule.dias,
      mensagem: String(data.get("mensagem") ?? editando.rule.mensagem),
    });
    setEditando(null);
  }

  return (
    <div>
      <PageHeader
        title="Retornos & regras"
        description="Cada procedimento tem suas próprias regras de retorno. Você configura os dias, as mensagens e a quantidade."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        {state.types.map((type) => (
          <Card key={type.id} className={!type.ativo ? "opacity-60" : undefined}>
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">{type.nome}</CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Valor médio {brl(type.preco)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {type.ativo ? "Ativo" : "Inativo"}
                </span>
                <Switch checked={type.ativo} onCheckedChange={() => toggleType(type.id)} />
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {type.regras.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-start gap-3 rounded-xl border border-border p-3"
                >
                  <Badge className="mt-0.5 shrink-0 border-0 bg-accent font-bold text-accent-foreground">
                    D+{rule.dias}
                  </Badge>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      {rule.label}
                      {rule.recorrente && (
                        <span className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                          <Repeat className="size-3" /> recorrente
                        </span>
                      )}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {rule.mensagem}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Editar regra"
                      onClick={() => setEditando({ typeId: type.id, rule })}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Switch
                      checked={rule.ativo}
                      onCheckedChange={(checked) =>
                        updateRule(type.id, rule.id, { ativo: Boolean(checked) })
                      }
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        As mensagens usam variáveis como {"{{nome}}"} e {"{{clinica}}"}, e toda mensagem enviada
        inclui a opção de descadastro automático (LGPD).
      </p>

      <Dialog open={Boolean(editando)} onOpenChange={(open) => !open && setEditando(null)}>
        <DialogContent>
          {editando && (
            <>
              <DialogHeader>
                <DialogTitle className="font-extrabold">Editar regra de retorno</DialogTitle>
                <DialogDescription>
                  {state.types.find((t) => t.id === editando.typeId)?.nome}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={salvar} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="label">Nome do retorno</Label>
                    <Input id="label" name="label" defaultValue={editando.rule.label} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="dias">Dias após o procedimento</Label>
                    <Input id="dias" name="dias" type="number" defaultValue={editando.rule.dias} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="mensagem">Mensagem</Label>
                  <Textarea
                    id="mensagem"
                    name="mensagem"
                    rows={5}
                    defaultValue={editando.rule.mensagem}
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Use {"{{nome}}"} para o nome da paciente e {"{{clinica}}"} para o nome da
                    clínica.
                  </p>
                </div>
                <Button type="submit" className="w-full font-semibold">
                  Salvar regra
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
