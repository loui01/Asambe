import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export default async function NewRidePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (user.role !== "driver") {
    redirect("/passenger");
  }

  const driverProfile = await prisma.driverProfile.findUnique({
    where: { userId: user.id },
  });

  if (!driverProfile || driverProfile.verificationStatus !== "APPROVED") {
    redirect("/verify/driver");
  }

  async function createRide(formData: FormData) {
    "use server";

    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "driver") {
      redirect("/auth/login");
    }

    const profile = await prisma.driverProfile.findUnique({
      where: { userId: currentUser.id },
    });

    if (!profile || profile.verificationStatus !== "APPROVED") {
      redirect("/verify/driver");
    }

    const pickupAddress = String(formData.get("pickupAddress") || "").trim();
    const destinationAddress = String(
      formData.get("destinationAddress") || "",
    ).trim();
    const departureDate = String(formData.get("departureDate") || "");
    const departureTime = String(formData.get("departureTime") || "");
    const seats = Number(formData.get("seats") || 0);
    const pricePerSeat = Number(formData.get("pricePerSeat") || 0);

    if (
      !pickupAddress ||
      !destinationAddress ||
      !departureDate ||
      !departureTime ||
      seats <= 0 ||
      pricePerSeat <= 0
    ) {
      return;
    }

    const departureAt = new Date(`${departureDate}T${departureTime}:00`);

    // TODO: Replace placeholder lat/lng with real geocoding.
    await prisma.ride.create({
      data: {
        driverId: currentUser.id,
        pickupAddress,
        pickupLat: -26.2041,
        pickupLng: 28.0473,
        destinationAddress,
        destinationLat: -29.8587,
        destinationLng: 31.0218,
        departureAt,
        availableSeats: seats,
        pricePerSeatCents: Math.round(pricePerSeat * 100),
      },
    });

    redirect("/driver");
  }

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-black px-6 pb-10 pt-8 text-zinc-50 sm:px-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          List a new ride
        </h1>
        <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
          Set your pickup, destination, time, seats, and price per seat.
        </p>
      </header>

      <section className="mt-8 max-w-xl rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-sm text-zinc-200">
        <form action={createRide} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Pickup point
            </label>
            <input
              type="text"
              name="pickupAddress"
              required
              className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="e.g. Johannesburg Park Station"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Destination
            </label>
            <input
              type="text"
              name="destinationAddress"
              required
              className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="e.g. Durban CBD"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-300">
                Date
              </label>
              <input
                type="date"
                name="departureDate"
                required
                className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-300">
                Time
              </label>
              <input
                type="time"
                name="departureTime"
                required
                className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-300">
                Available seats
              </label>
              <input
                type="number"
                name="seats"
                min={1}
                max={8}
                required
                className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
                placeholder="e.g. 3"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-300">
                Price per seat (R)
              </label>
              <input
                type="number"
                name="pricePerSeat"
                min={1}
                step="0.5"
                required
                className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
                placeholder="e.g. 250"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400"
            >
              Publish ride
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

