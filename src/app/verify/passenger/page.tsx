import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ImageUploadField } from "@/components/ImageUploadField";

export default async function VerifyPassengerPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (user.role !== "passenger") {
    redirect("/driver");
  }

  const profile = await prisma.passengerProfile.findUnique({
    where: { userId: user.id },
  });

  async function submit(formData: FormData) {
    "use server";

    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "passenger") {
      redirect("/auth/login");
    }

    const idNumber = String(formData.get("idNumber") || "").trim();
    const profilePhotoUrl = String(formData.get("profilePhotoUrl") || "").trim();
    const selfieWithIdUrl = String(
      formData.get("selfieWithIdUrl") || "",
    ).trim();

    if (!idNumber) {
      return;
    }

    await prisma.passengerProfile.upsert({
      where: { userId: currentUser.id },
      update: {
        idNumber,
        profilePhotoUrl: profilePhotoUrl || undefined,
        selfieWithIdUrl: selfieWithIdUrl || undefined,
        verificationStatus: "APPROVED",
      },
      create: {
        userId: currentUser.id,
        idNumber,
        profilePhotoUrl: profilePhotoUrl || undefined,
        selfieWithIdUrl: selfieWithIdUrl || undefined,
        verificationStatus: "APPROVED",
      },
    });

    redirect("/account");
  }

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-black px-6 pb-10 pt-8 text-zinc-50 sm:px-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Passenger verification
        </h1>
        <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
          Share your ID details so drivers know who they&apos;re travelling
          with.
        </p>
      </header>

      <section className="mt-8 max-w-xl rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-xs text-zinc-200 sm:text-sm">
        <form action={submit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              ID number
            </label>
            <input
              type="text"
              name="idNumber"
              required
              defaultValue={profile?.idNumber ?? ""}
              className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="e.g. 0000000000000"
            />
          </div>

          <ImageUploadField
            label="Profile photo"
            name="profilePhoto"
            category="passenger_profile"
            helperText="Clear photo of your face so drivers can recognise you."
            defaultUrl={profile?.profilePhotoUrl ?? null}
          />

          <ImageUploadField
            label="Selfie holding ID"
            name="selfieWithId"
            category="passenger_selfie"
            helperText="Hold your ID in your right hand next to your face so we know it&apos;s you."
            defaultUrl={profile?.selfieWithIdUrl ?? null}
          />

          <button
            type="submit"
            className="mt-4 inline-flex items-center justify-center rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400"
          >
            Save and verify
          </button>
        </form>
      </section>
    </main>
  );
}

