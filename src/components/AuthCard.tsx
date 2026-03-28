import type { PropsWithChildren } from "react";

type AuthCardProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
}>;

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <section className="w-full max-w-md rounded-xl border border-black/10 bg-[#F6FAFF]/95 p-8 text-[#1D2A44] shadow-2xl">
      <h1 className="text-4xl font-bold leading-tight">{title}</h1>
      {subtitle ? <p className="mt-2 text-sm text-[#173B64]/80">{subtitle}</p> : null}
      <div className="mt-6 space-y-4">{children}</div>
    </section>
  );
}
