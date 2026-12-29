import type { ComponentProps, ReactNode } from "react";

interface Shell { id: string; label: string; error?: string }

function FieldShell({ id, label, error, children }: Shell & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium text-soft">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1.5 text-[0.95rem] text-bad">{error}</p>}
    </div>
  );
}

export const Input = ({ id, label, error, ...p }: Shell & ComponentProps<"input">) => (
  <FieldShell {...{ id, label, error }}><input id={id} className="field" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...p} /></FieldShell>
);
export const Textarea = ({ id, label, error, ...p }: Shell & ComponentProps<"textarea">) => (
  <FieldShell {...{ id, label, error }}><textarea id={id} className="field resize-y" rows={5} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...p} /></FieldShell>
);
