import Link from "next/link";
import { redirect } from "next/navigation";
import { destroySession, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function PassengerDashboardPage() {
  const user = await getCurrentUser();

  async function logout() {
    "use server";
    await destroySession();
    redirect("/");
  }

  if (!user) {
    redirect("/auth/login");
  }

  if (user.role !== "passenger") {
    redirect("/driver");
  }

  const now = new Date();
  const upcomingTrips = await prisma.booking.findMany({
    where: {
      passengerId: user.id,
      status: "ACCEPTED",
      ride: {
        departureAt: {
          gte: now,
        },
      },
    },
    include: {
      ride: true,
    },
    orderBy: {
      ride: {
        departureAt: "asc",
      },
    },
  });

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-black px-6 pb-10 pt-8 text-zinc-50 sm:px-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Passenger dashboard
          </h1>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            Signed in as <span className="font-medium">{user.email}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/account"
            className="rounded-full border border-zinc-700 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:text-zinc-50 sm:text-sm"
          >
            Account
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-full border border-zinc-700 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:text-zinc-50 sm:text-sm"
            >
              Log out
            </button>
          </form>
        </div>
      </header>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="col-span-2 rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-sm text-zinc-300">
          <p className="text-sm font-medium text-zinc-100">
            Find your next ride
          </p>
          <p className="mt-2 text-xs text-zinc-400 sm:text-sm">
            Soon you&apos;ll be able to search rides near you, request seats,
            and track your trips from here.
          </p>
          <Link
            href="/rides"
            className="mt-4 inline-flex items-center justify-center rounded-2xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400 sm:text-sm"
          >
            Browse rides
          </Link>
        </div>

        <div className="rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-xs text-zinc-300 sm:text-sm">
          <p className="font-medium text-zinc-100">Safety & verification</p>
          <p className="mt-2 text-xs text-zinc-400 sm:text-sm">
            In the next step we&apos;ll guide you through ID checks and safety
            tools so your trips feel secure.
          </p>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border border-dashed border-zinc-800 bg-zinc-950/40 p-6 text-xs text-zinc-400 sm:text-sm">
        <p className="font-medium text-zinc-200">Your upcoming trips</p>
        {upcomingTrips.length === 0 ? (
          <p className="mt-2">
            You don&apos;t have any trips booked yet. Once a driver accepts
            your seat request, it&apos;ll appear here with pickup details.
          </p>
        ) : (
          <ul className="mt-4 space-y-3 text-zinc-200">
            {upcomingTrips.map((booking) => (
              <li
                key={booking.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-xs sm:text-sm"
              >
                <div>
                  <p className="font-medium">
                    {booking.ride.pickupAddress} →{" "}
                    {booking.ride.destinationAddress}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400 sm:text-xs">
                    {booking.ride.departureAt.toLocaleString()} · 1 seat booked
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

