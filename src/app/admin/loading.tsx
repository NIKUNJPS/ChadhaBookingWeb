/** Shown while an admin page loads (slow mobile connections). */
export default function AdminLoading() {
  return (
    <div className="adm-loading" role="status" aria-live="polite">
      <span className="adm-spinner" aria-hidden="true" />
      Loading…
    </div>
  );
}
