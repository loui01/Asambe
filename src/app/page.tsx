import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-black text-zinc-50">
      <header className="flex items-center justify-between px-6 py-4 sm:px-10 sm:py-6">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-zinc-950">
            A
          </span>
          <span className="text-lg font-semibold tracking-tight sm:text-xl">
            Asambe
          </span>
        </div>
        <nav className="flex items-center gap-3 text-sm text-zinc-300">
          <Link
            href="/auth/login"
            className="rounded-full border border-zinc-700 px-4 py-1.5 text-xs font-medium hover:border-zinc-500 hover:text-zinc-100 sm:text-sm"
          >
            Log in
          </Link>
          <Link
            href="/auth/signup"
            className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400 sm:text-sm"
          >
            Sign up
          </Link>
        </nav>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center px-6 pb-16 pt-4 sm:px-10 sm:pb-24">
        <div className="w-full max-w-3xl text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
            Community ride-sharing for South Africa
          </p>
          <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
            Asambe – let&apos;s go, together.
          </h1>
          <p className="mt-5 max-w-xl text-balance text-sm leading-relaxed text-zinc-300 sm:text-base">
            Drivers with empty seats. Passengers who need a safe, affordable
            lift. Asambe connects trusted people going the same way, with clear
            pickups and simple bookings built for South African commuters.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/auth/signup?role=passenger"
                className="inline-flex flex-1 items-center justify-center rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400"
              >
                Sign up to ride
              </Link>
              <Link
                href="/auth/signup?role=driver"
                className="inline-flex flex-1 items-center justify-center rounded-full border border-zinc-700 px-6 py-3 text-sm font-medium text-zinc-100 hover:border-zinc-500 hover:text-zinc-50"
              >
                I want to drive
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-4 text-left text-xs text-zinc-300 sm:grid-cols-3 sm:text-sm">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
              <p className="font-medium text-zinc-50">Safety first</p>
              <p className="mt-1 text-xs text-zinc-400">
                Verified drivers, vehicles and passengers with built-in safety
                tools for every trip.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
              <p className="font-medium text-zinc-50">Fair for everyone</p>
              <p className="mt-1 text-xs text-zinc-400">
                Drivers set the price per seat. Asambe only takes a small fee
                when a ride is completed.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
              <p className="font-medium text-zinc-50">Built for commuters</p>
              <p className="mt-1 text-xs text-zinc-400">
                Simple, clean interface that works beautifully on your phone
                when you&apos;re on the move.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-900 px-6 py-4 text-center text-xs text-zinc-500 sm:px-10">
        Asambe · Let&apos;s go · Community ride-sharing for South Africa
      </footer>
    </main>
  );
}
