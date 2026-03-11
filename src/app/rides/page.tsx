import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export default async function RidesPage() {
  async function requestSeat(formData: FormData) {
    "use server";

    const user = await getCurrentUser();
    if (!user) {
      redirect("/auth/login");
    }

    if (user.role !== "passenger") {
      redirect("/driver");
    }

    const passengerProfile = await prisma.passengerProfile.findUnique({
      where: { userId: user.id },
    });

    if (!passengerProfile || passengerProfile.verificationStatus !== "APPROVED") {
      redirect("/verify/passenger");
    }

    const rideId = String(formData.get("rideId") || "");
    if (!rideId) {
      return;
    }

    await prisma.booking.create({
      data: {
        rideId,
        passengerId: user.id,
        seatsCount: 1,
      },
    });

    redirect("/passenger");
  }

  const now = new Date();

  const rides = await prisma.ride.findMany({
    where: {
      departureAt: {
        gte: now,
      },
    },
    include: {
      driver: true,
    },
    orderBy: {
      departureAt: "asc",
    },
    take: 50,
  });

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-black px-6 pb-10 pt-8 text-zinc-50 sm:px-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Available rides
          </h1>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            Upcoming rides listed by verified drivers on Asambe.
          </p>
        </div>
      </header>

      <section className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-xs text-zinc-300 sm:text-sm">
        {rides.length === 0 ? (
          <p className="text-zinc-400">
            No upcoming rides yet. Check back soon or ask a driver you trust to
            list their trip on Asambe.
          </p>
        ) : (
          <ul className="space-y-3">
            {rides.map((ride) => (
              <li
                key={ride.id}
                className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-50">
                    {ride.pickupAddress} → {ride.destinationAddress}
                  </p>
                  <p className="text-[11px] text-zinc-400 sm:text-xs">
                    {ride.departureAt.toLocaleString()} ·{" "}
                    {ride.availableSeats} seats · R
                    {(ride.pricePerSeatCents / 100).toFixed(0)} per seat
                  </p>
                  <p className="text-[11px] text-zinc-500 sm:text-xs">
                    Driver:{" "}
                    <span className="font-medium text-zinc-200">
                      {ride.driver.name}
                    </span>
                  </p>
                </div>
                <form
                  action={requestSeat}
                  className="flex items-center justify-end gap-2"
                >
                  <input type="hidden" name="rideId" value={ride.id} />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-2xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400 sm:text-sm"
                  >
                    Request seat
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

