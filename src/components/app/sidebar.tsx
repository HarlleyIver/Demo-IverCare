"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  HeartPulse,
  LayoutDashboard,
  MessageCircle,
  Repeat,
  RotateCcw,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/lib/store";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/agenda", label: "Agenda de retornos", icon: CalendarClock },
  { href: "/mensagens", label: "Mensagens", icon: MessageCircle },
  { href: "/pacientes", label: "Pacientes", icon: Users },
  { href: "/procedimentos", label: "Procedimentos", icon: Sparkles },
  { href: "/regras", label: "Retornos & regras", icon: Repeat },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { resetDemo } = useDemo();

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
      <div className="flex items-center gap-3 px-5 pt-6 pb-8">
        <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#9d174d] to-[#db2777] text-white shadow-sm">
          <HeartPulse className="size-5" />
        </div>
        <div>
          <p className="text-base font-extrabold tracking-tight">IverCare</p>
          <p className="text-[11px] font-medium text-muted-foreground">Funcionário Virtual</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className={cn("size-4", active && "text-primary")} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 p-4">
        <div className="rounded-xl border border-dashed border-border bg-muted/50 p-3">
          <p className="text-xs font-semibold">Demonstração comercial</p>
          <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
            Dados fictícios. O envio de WhatsApp é simulado.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2 w-full text-xs"
            onClick={resetDemo}
          >
            <RotateCcw className="size-3.5" />
            Reiniciar demo
          </Button>
        </div>
      </div>
    </aside>
  );
}
