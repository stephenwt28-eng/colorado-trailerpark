"use client";

// Shown when something on an admin page fails, for example when the
// database is paused or a form is missing a required field.
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="card max-w-xl p-6">
      <h1 className="section-title">Something went wrong</h1>
      <p className="mt-2">
        The last action didn&apos;t finish. Try again. If it keeps happening, send Stephen
        this code: <code>{error.digest ?? error.message}</code>
      </p>
      <button type="button" onClick={reset} className="btn-primary mt-4">
        Try again
      </button>
    </div>
  );
}
