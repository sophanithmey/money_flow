import type { Metadata } from "next";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <section className="mt-32">
      <h1 className="text-2xl font-semibold tracking-tight">You&rsquo;re offline</h1>
      <p className="mt-2 text-ink-soft">
        Check your connection and try again. Anything you&rsquo;ve saved on this device is still here.
      </p>
    </section>
  );
}
