import Link from "next/link";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export default function LoginPage() {
  async function handleSubmit(formData: FormData) {
    "use server";

    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    if (!email || !password) {
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // In a real app surface an error; for now just return.
      return;
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return;
    }

    const role = user.role === "driver" ? "driver" : "passenger";
    await createSession(user.id, role);

    if (role === "driver") {
      redirect("/driver");
    } else {
      redirect("/passenger");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-zinc-950 via-zinc-900 to-black px-6 text-zinc-50 sm:px-4">
      <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 shadow-lg sm:p-8">
        <Link
          href="/"
          className="inline-flex items-center text-xs font-medium text-zinc-400 hover:text-zinc-100"
        >
          ← Back to Asambe
        </Link>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          Log in
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Use the email and password you used to sign up.
        </p>

        <form action={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              className="h-11 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="you@example.co.za"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              className="h-11 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="Your password"
            />
          </div>

          <button
            type="submit"
            className="mt-2 flex w-full items-center justify-center rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400"
          >
            Log in
          </button>

          <p className="mt-2 text-xs text-zinc-500">
            Don&apos;t have an account yet?{" "}
            <Link
              href="/auth/signup"
              className="font-medium text-emerald-400 hover:text-emerald-300"
            >
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

