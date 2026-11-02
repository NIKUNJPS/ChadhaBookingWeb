"use client";

import { useFormStatus } from "react-dom";

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button type="button" className="abtn no-print" onClick={() => window.print()}>
      {label}
    </button>
  );
}

/** Submit button that asks for confirmation first and shows a pending state. */
export function ConfirmSubmit({
  children,
  confirm,
  className = "abtn",
  name,
  value,
}: {
  children: React.ReactNode;
  confirm?: string;
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      name={name}
      value={value}
      disabled={pending}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
