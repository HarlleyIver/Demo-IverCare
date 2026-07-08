"use client";

import { MessageCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useDemo, useDemoState } from "@/lib/store";
import { PageHeader } from "@/components/app/page-header";

export default function ConfiguracoesPage() {
  const state = useDemoState();
  const { resetDemo } = useDemo();
  const c = state.clinic;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Configurações"
        description="Perfil da clínica e canal de comunicação."
      />

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold">Perfil da clínica</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Nome da clínica</Label>
              <Input defaultValue={c.nome} />
            </div>
            <div className="space-y-1.5">
              <Label>Responsável</Label>
              <Input defaultValue={c.responsavel} />
            </div>
            <div className="space-y-1.5">
              <Label>Telefone</Label>
              <Input defaultValue={c.telefone} />
            </div>
            <div className="space-y-1.5">
              <Label>Endereço</Label>
              <Input defaultValue={c.endereco} />
            </div>
            <div className="space-y-1.5">
              <Label>Horário de atendimento</Label>
              <Input defaultValue={c.horario} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="size-4 text-primary" />
              <CardTitle className="text-base font-bold">Canal de envio</CardTitle>
            </div>
            <Badge className="border-0 bg-amber-50 font-bold text-amber-700 ring-1 ring-amber-100">
              Simulado (demo)
            </Badge>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Nesta demonstração, as mensagens são simuladas dentro do sistema. Na versão
              completa, o IverCare envia pelo{" "}
              <span className="font-semibold text-foreground">WhatsApp oficial (Cloud API)</span>,
              com número dedicado da clínica e modelos de mensagem aprovados.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center gap-2">
            <ShieldCheck className="size-4 text-primary" />
            <CardTitle className="text-base font-bold">Privacidade (LGPD)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>· Pacientes só recebem mensagens com consentimento registrado no cadastro.</p>
            <p>· Toda mensagem inclui opção de descadastro — quem responde “SAIR” não recebe mais contato.</p>
            <p>· Os dados pertencem à clínica e podem ser exportados ou excluídos a qualquer momento.</p>
          </CardContent>
        </Card>

        <Separator />

        <Card className="border-dashed">
          <CardContent className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Reiniciar demonstração</p>
              <p className="text-xs text-muted-foreground">
                Restaura todos os dados fictícios ao estado inicial.
              </p>
            </div>
            <Button variant="outline" onClick={resetDemo}>
              <RotateCcw className="size-4" /> Reiniciar demo
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
