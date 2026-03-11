import Link from "next/link";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

type Role = "passenger" | "driver";

interface SignupPageProps {
  searchParams: { role?: Role };
}

export default function SignupPage({ searchParams }: SignupPageProps) {
  const initialRole = (searchParams.role as Role) || "passenger";

  async function handleSubmit(formData: FormData) {
    "use server";

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const phone = String(formData.get("phone") || "").trim();
    const password = String(formData.get("password") || "");
    const role = (formData.get("role") as Role) || "passenger";

    if (!name || !email || !phone || !password) {
      return;
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }],
      },
    });

    if (existing) {
      // For now just redirect back; later surface a proper error message.
      redirect("/auth/login");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: passwordHash,
        role,
        driverProfile:
          role === "driver"
            ? {
                create: {
                  licenseNumber: "",
                  vehicleMakeModel: "",
                  vehicleRegistration: "",
                },
              }
            : undefined,
        passengerProfile:
          role === "passenger"
            ? {
                create: {},
              }
            : undefined,
      },
    });

    redirect("/auth/placeholder");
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
          Create your Asambe account
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Choose whether you&apos;re signing up to ride, to drive, or both.
        </p>

        <form action={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-1 text-xs sm:text-sm">
            <label className="flex cursor-pointer items-center justify-center rounded-xl text-center">
              <input
                type="radio"
                name="role"
                value="passenger"
                defaultChecked={initialRole === "passenger"}
                className="peer sr-only"
              />
              <span className="flex w-full items-center justify-center rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 transition peer-checked:bg-emerald-500 peer-checked:text-zinc-950 sm:text-sm">
                I&apos;m a passenger
              </span>
            </label>
            <label className="flex cursor-pointer items-center justify-center rounded-xl text-center">
              <input
                type="radio"
                name="role"
                value="driver"
                defaultChecked={initialRole === "driver"}
                className="peer sr-only"
              />
              <span className="flex w-full items-center justify-center rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 transition peer-checked:bg-emerald-500 peer-checked:text-zinc-950 sm:text-sm">
                I&apos;m a driver
              </span>
            </label>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Full name
            </label>
            <input
              type="text"
              name="name"
              required
              autoComplete="name"
              className="h-11 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="Name and surname"
            />
          </div>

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
              Mobile number
            </label>
            <input
              type="tel"
              name="phone"
              required
              autoComplete="tel"
              className="h-11 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="+27 71 234 5678"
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
              minLength={8}
              autoComplete="new-password"
              className="h-11 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="At least 8 characters"
            />
          </div>

          <button
            type="submit"
            className="mt-2 flex w-full items-center justify-center rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400"
          >
            Continue
          </button>

          <p className="mt-2 text-xs text-zinc-500">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-medium text-emerald-400 hover:text-emerald-300"
            >
              Log in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

