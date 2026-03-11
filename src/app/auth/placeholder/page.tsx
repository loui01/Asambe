import Link from "next/link";

export default function AuthPlaceholderPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-zinc-950 via-zinc-900 to-black px-6 text-zinc-50 sm:px-4">
      <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-center shadow-lg sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          You&apos;re in, Asambe.
        </h1>
        <p className="mt-3 text-sm text-zinc-400">
          Signup is wired to a placeholder screen for now. Next step is
          connecting this flow to the real database and dashboard for drivers
          and passengers.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400"
          >
            Back to home
          </Link>
          <Link
            href="/auth/login"
            className="inline-flex items-center justify-center rounded-2xl border border-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-100 hover:border-zinc-600"
          >
            Go to login
          </Link>
        </div>
      </div>
    </main>
  );
}

