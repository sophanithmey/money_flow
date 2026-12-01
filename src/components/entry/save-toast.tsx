/** Brief confirmation after saving. Announced to screen readers. */
export function SaveToast({
  message,
  variant = "success",
}: {
  message: string | null;
  variant?: "success" | "error";
}) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live={variant === "error" ? "assertive" : "polite"}
      className="pointer-events-none fixed inset-x-0 top-[calc(1rem+env(safe-area-inset-top))] z-30 flex justify-center"
    >
      {message && (
        <span
          className={`rounded-chip px-5 py-3 text-sm font-semibold shadow-lg ${
            variant === "error"
              ? "bg-pastel-rose text-red-700"
              : "bg-ink text-white"
          }`}
        >
          {message}
        </span>
      )}
    </div>
  );
}
