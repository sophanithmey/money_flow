import { LoginForm } from "@/components/auth/login-form";
import { LoginHeader } from "@/components/auth/login-header";

export function LoginScreen() {
  return (
    <div className="relative flex flex-1 flex-col justify-center py-8 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-10 h-32 w-64 -translate-x-1/2 rounded-full bg-pastel-lavender/55 blur-3xl"
      />

      <section className="relative mx-auto w-full max-w-sm">
        <LoginHeader />
        <LoginForm />
        <p className="mt-5 text-center text-xs leading-5 text-ink-faint">
          Your financial data stays private and secure.
        </p>
      </section>
    </div>
  );
}
