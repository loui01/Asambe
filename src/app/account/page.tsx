import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  const [driverProfile, passengerProfile] = await Promise.all([
    prisma.driverProfile.findUnique({
      where: { userId: user.id },
    }),
    prisma.passengerProfile.findUnique({
      where: { userId: user.id },
    }),
  ]);

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-black px-6 pb-10 pt-8 text-zinc-50 sm:px-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Account settings
          </h1>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            Manage your Asambe profile and verification details.
          </p>
        </div>
        <Link
          href={user.role === "driver" ? "/driver" : "/passenger"}
          className="rounded-full border border-zinc-700 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:text-zinc-50 sm:text-sm"
        >
          Back to dashboard
        </Link>
      </header>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-xs text-zinc-300 sm:text-sm">
          <p className="font-medium text-zinc-100">Profile</p>
          <dl className="mt-3 space-y-2">
            <div className="flex justify-between">
              <dt className="text-zinc-400">Name</dt>
              <dd className="font-medium text-zinc-100">{user.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-400">Email</dt>
              <dd className="font-medium text-zinc-100">{user.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-400">Mobile</dt>
              <dd className="font-medium text-zinc-100">{user.phone}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-400">Role</dt>
              <dd className="font-medium text-zinc-100 capitalize">
                {user.role}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-xs text-zinc-300 sm:text-sm">
          <p className="font-medium text-zinc-100">Verification status</p>

          {user.role === "driver" ? (
            <div className="mt-3 space-y-2">
              <p className="text-[11px] text-zinc-400 sm:text-xs">
                Driver and vehicle checks help keep every trip safer.
              </p>
              <div className="mt-2 flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950/80 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-zinc-100">
                    Driver & vehicle
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400 sm:text-xs">
                    Status:{" "}
                    <span className="font-semibold text-zinc-100">
                      {driverProfile?.verificationStatus ?? "PENDING"}
                    </span>
                  </p>
                </div>
                <Link
                  href="/verify/driver"
                  className="rounded-full border border-zinc-700 px-3 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-500 hover:text-zinc-50 sm:text-xs"
                >
                  Update details
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <p className="text-[11px] text-zinc-400 sm:text-xs">
                ID checks help drivers trust who they are travelling with.
              </p>
              <div className="mt-2 flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950/80 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-zinc-100">
                    Passenger ID
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400 sm:text-xs">
                    Status:{" "}
                    <span className="font-semibold text-zinc-100">
                      {passengerProfile?.verificationStatus ?? "PENDING"}
                    </span>
                  </p>
                </div>
                <Link
                  href="/verify/passenger"
                  className="rounded-full border border-zinc-700 px-3 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-500 hover:text-zinc-50 sm:text-xs"
                >
                  Update details
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

