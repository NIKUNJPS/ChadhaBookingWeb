"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Admin error boundary: a plain message and a retry, never a stack trace. */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="adm-panel" role="alert">
      <h1 style={{ fontSize: "1.6rem", marginTop: 0 }}>Something went wrong</h1>
      <p>
        The page could not be loaded. This is usually a brief connection problem with the database — nothing you entered has been
        lost unless you were in the middle of saving.
      </p>
      {error.digest ? <p className="field-hint">Reference: {error.digest}</p> : null}
      <div className="adm-actions">
        <button type="button" className="abtn abtn-primary" onClick={reset}>
          Try again
        </button>
        <Link href="/admin" className="abtn">
          Dashboard
        </Link>
      </div>
    </div>
  );
}
