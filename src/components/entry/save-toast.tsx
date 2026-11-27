/** Brief confirmation after saving. Announced to screen readers. */
export function SaveToast({ message }: { message: string | null }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-30 flex justify-center">
      {message && (
        <span className="rounded-chip bg-ink px-5 py-3 text-sm font-semibold text-white shadow-lg">
          {message}
        </span>
      )}
    </div>
  );
}
