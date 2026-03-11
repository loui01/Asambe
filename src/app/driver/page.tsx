import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, destroySession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DriverDashboardPage() {
  const user = await getCurrentUser();

  async function logout() {
    "use server";
    await destroySession();
    redirect("/");
  }

  async function updateBookingStatus(formData: FormData) {
    "use server";

    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "driver") {
      redirect("/auth/login");
    }

    const bookingId = String(formData.get("bookingId") || "");
    const action = String(formData.get("action") || "");

    if (!bookingId || (action !== "accept" && action !== "reject")) {
      return;
    }

    const status = action === "accept" ? "ACCEPTED" : "REJECTED";

    await prisma.booking.update({
      where: { id: bookingId },
      data: { status },
    });

    redirect("/driver");
  }

  if (!user) {
    redirect("/auth/login");
  }

  if (user.role !== "driver") {
    redirect("/passenger");
  }

  const rides = await prisma.ride.findMany({
    where: { driverId: user.id },
    orderBy: { departureAt: "asc" },
  });

  const bookingRequests = await prisma.booking.findMany({
    where: {
      status: "PENDING",
      ride: {
        driverId: user.id,
      },
    },
    include: {
      ride: true,
      passenger: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-black px-6 pb-10 pt-8 text-zinc-50 sm:px-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Driver dashboard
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
            Get ready to drive
          </p>
          <p className="mt-2 text-xs text-zinc-400 sm:text-sm">
            List rides, see passenger requests, and track your earnings from
            here as we grow Asambe.
          </p>
          <Link
            href="/driver/rides/new"
            className="mt-4 inline-flex items-center justify-center rounded-2xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400 sm:text-sm"
          >
            List a new ride
          </Link>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border border-dashed border-zinc-800 bg-zinc-950/40 p-6 text-xs text-zinc-400 sm:text-sm">
        <p className="font-medium text-zinc-200">Your upcoming rides</p>
        {rides.length === 0 ? (
          <p className="mt-2">
            You don&apos;t have any rides listed yet. Once you create one,
            it&apos;ll appear here with passenger bookings.
          </p>
        ) : (
          <ul className="mt-4 space-y-3 text-zinc-200">
            {rides.map((ride) => (
              <li
                key={ride.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-xs sm:text-sm"
              >
                <div>
                  <p className="font-medium">
                    {ride.pickupAddress} → {ride.destinationAddress}
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400 sm:text-xs">
                    {ride.departureAt.toLocaleString()} · {ride.availableSeats}{" "}
                    seats · R{(ride.pricePerSeatCents / 100).toFixed(0)} per
                    seat
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-xs text-zinc-400 sm:text-sm">
        <p className="font-medium text-zinc-200">Seat requests</p>
        {bookingRequests.length === 0 ? (
          <p className="mt-2">
            When passengers request seats on your rides, they&apos;ll appear
            here for you to accept or reject.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {bookingRequests.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-zinc-100">
                    {booking.passenger.name} requested a seat
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400 sm:text-xs">
                    Ride: {booking.ride.pickupAddress} →{" "}
                    {booking.ride.destinationAddress} ·{" "}
                    {booking.ride.departureAt.toLocaleString()}
                  </p>
                </div>
                <form
                  action={updateBookingStatus}
                  className="flex items-center gap-2"
                >
                  <input type="hidden" name="bookingId" value={booking.id} />
                  <button
                    type="submit"
                    name="action"
                    value="reject"
                    className="inline-flex items-center justify-center rounded-2xl border border-zinc-700 px-3 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-zinc-500 sm:text-xs"
                  >
                    Reject
                  </button>
                  <button
                    type="submit"
                    name="action"
                    value="accept"
                    className="inline-flex items-center justify-center rounded-2xl bg-emerald-500 px-4 py-1.5 text-[11px] font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400 sm:text-xs"
                  >
                    Accept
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

