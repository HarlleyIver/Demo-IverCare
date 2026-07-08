"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useDemoState } from "@/lib/store";
import { RunRoutineDialog } from "./run-routine-dialog";

export function Header() {
  const state = useDemoState();
  const hoje = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-6">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{state.clinic.nome}</p>
          <p className="text-xs text-muted-foreground first-letter:uppercase">{hoje}</p>
        </div>
        <div className="flex items-center gap-3">
          <RunRoutineDialog />
          <Avatar className="size-9 border border-border">
            <AvatarFallback className="bg-accent text-xs font-bold text-accent-foreground">
              DM
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
