"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { CheckCircle2, HeartPulse, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const bullets = [
  "Retornos automáticos por WhatsApp, no momento certo",
  "Pacientes recuperadas sem esforço da recepção",
  "Faturamento recuperado visível em tempo real",
];

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => router.push("/dashboard"), 600);
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#831843] via-[#9d174d] to-[#be185d] p-12 text-white lg:flex">
        <div className="absolute -top-32 -right-32 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 size-105 rounded-full bg-black/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30">
            <HeartPulse className="size-6" />
          </div>
          <div>
            <p className="text-xl font-extrabold tracking-tight">IverCare</p>
            <p className="text-xs font-medium text-white/70">Funcionário Virtual</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight">
            O funcionário que nunca esquece uma cliente.
          </h1>
          <p className="mt-4 text-white/80">
            O IverCare acompanha cada procedimento da sua clínica e chama cada
            paciente de volta na hora certa — todos os dias, sem falhar.
          </p>
          <ul className="mt-8 space-y-3">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-3 text-sm font-medium">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-white/90" />
                {b}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/60">
          IverCare · um produto <span className="font-semibold text-white/80">IverCode</span>
        </p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <HeartPulse className="size-5" />
            </div>
            <p className="text-lg font-extrabold">IverCare</p>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight">Bem-vinda de volta 👋</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Entre para acompanhar os retornos da sua clínica.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                defaultValue="daiana@esteticadaianamaia.com.br"
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="senha">Senha</Label>
              <Input id="senha" type="password" defaultValue="ivercare2026" className="h-10" />
            </div>
            <Button type="submit" className="h-10 w-full text-sm font-semibold" disabled={loading}>
              {loading && <Loader2 className="size-4 animate-spin" />}
              Entrar na minha clínica
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Ambiente de demonstração · dados fictícios
          </p>
        </div>
      </div>
    </div>
  );
}
