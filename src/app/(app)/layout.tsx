"use client";

import { ReactNode } from "react";
import { HeartPulse } from "lucide-react";
import { DemoProvider, useDemo } from "@/lib/store";
import { Sidebar } from "@/components/app/sidebar";
import { Header } from "@/components/app/header";

function Gate({ children }: { children: ReactNode }) {
  const { state } = useDemo();

  if (!state) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex animate-pulse items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#9d174d] to-[#db2777] text-white">
            <HeartPulse className="size-6" />
          </div>
          <p className="text-lg font-extrabold">IverCare</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <DemoProvider>
      <Gate>{children}</Gate>
    </DemoProvider>
  );
}
