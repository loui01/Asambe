import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ImageUploadField } from "@/components/ImageUploadField";

export default async function VerifyDriverPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login");
  }

  if (user.role !== "driver") {
    redirect("/passenger");
  }

  const profile = await prisma.driverProfile.findUnique({
    where: { userId: user.id },
  });

  async function submit(formData: FormData) {
    "use server";

    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "driver") {
      redirect("/auth/login");
    }

    const licenseNumber = String(formData.get("licenseNumber") || "").trim();
    const vehicleMakeModel = String(
      formData.get("vehicleMakeModel") || "",
    ).trim();
    const vehicleRegistration = String(
      formData.get("vehicleRegistration") || "",
    ).trim();

    const profilePhotoUrl = String(formData.get("profilePhotoUrl") || "").trim();
    const idDocumentUrl = String(formData.get("idPhotoUrl") || "").trim();
    const selfieWithIdUrl = String(
      formData.get("selfieWithIdUrl") || "",
    ).trim();
    const vehiclePhotoUrl = String(
      formData.get("vehiclePhotoUrl") || "",
    ).trim();
    const licenseDiskUrl = String(
      formData.get("licenseDiskUrl") || "",
    ).trim();
    const insuranceDocumentUrl = String(
      formData.get("insuranceDocUrl") || "",
    ).trim();

    if (!licenseNumber || !vehicleMakeModel || !vehicleRegistration) {
      return;
    }

    // TODO: Handle image uploads by posting files to secure object storage
    // (e.g. S3, R2) from the client or a dedicated upload endpoint, then
    // save only the resulting URLs on the profile. Server Actions in this
    // project are currently limited to handling text fields reliably.

    await prisma.driverProfile.upsert({
      where: { userId: currentUser.id },
      update: {
        licenseNumber,
        vehicleMakeModel,
        vehicleRegistration,
        profilePhotoUrl: profilePhotoUrl || undefined,
        idDocumentUrl: idDocumentUrl || undefined,
        selfieWithIdUrl: selfieWithIdUrl || undefined,
        vehiclePhotoUrl: vehiclePhotoUrl || undefined,
        licenseDiskUrl: licenseDiskUrl || undefined,
        insuranceDocumentUrl: insuranceDocumentUrl || undefined,
        verificationStatus: "APPROVED",
      },
      create: {
        userId: currentUser.id,
        licenseNumber,
        vehicleMakeModel,
        vehicleRegistration,
        profilePhotoUrl: profilePhotoUrl || undefined,
        idDocumentUrl: idDocumentUrl || undefined,
        selfieWithIdUrl: selfieWithIdUrl || undefined,
        vehiclePhotoUrl: vehiclePhotoUrl || undefined,
        licenseDiskUrl: licenseDiskUrl || undefined,
        insuranceDocumentUrl: insuranceDocumentUrl || undefined,
        verificationStatus: "APPROVED",
      },
    });

    redirect("/account");
  }

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-black px-6 pb-10 pt-8 text-zinc-50 sm:px-10">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Driver verification
        </h1>
        <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
          Share your licence and vehicle details so passengers know who&apos;s
          driving.
        </p>
      </header>

      <section className="mt-8 max-w-xl rounded-3xl border border-zinc-800 bg-zinc-950/60 p-6 text-xs text-zinc-200 sm:text-sm">
        <form action={submit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Licence number
            </label>
            <input
              type="text"
              name="licenseNumber"
              required
              defaultValue={profile?.licenseNumber ?? ""}
              className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="e.g. 1234567890"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Vehicle make & model
            </label>
            <input
              type="text"
              name="vehicleMakeModel"
              required
              defaultValue={profile?.vehicleMakeModel ?? ""}
              className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="e.g. Toyota Corolla"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-300">
              Vehicle registration
            </label>
            <input
              type="text"
              name="vehicleRegistration"
              required
              defaultValue={profile?.vehicleRegistration ?? ""}
              className="h-10 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-emerald-400"
              placeholder="e.g. CA 123 456"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ImageUploadField
              label="Profile photo"
              name="profilePhoto"
              category="driver_profile"
              helperText="Clear photo of your face so passengers can recognise you."
              defaultUrl={profile?.profilePhotoUrl ?? null}
            />
            <ImageUploadField
              label="ID document"
              name="idPhoto"
              category="driver_id"
              helperText="A photo of your ID document. Sensitive data is stored securely."
              defaultUrl={profile?.idDocumentUrl ?? null}
            />
          </div>

          <ImageUploadField
            label="Selfie holding ID"
            name="selfieWithId"
            category="driver_selfie"
            helperText="Hold your ID in your right hand next to your face so we know it&apos;s you."
            defaultUrl={profile?.selfieWithIdUrl ?? null}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <ImageUploadField
              label="Vehicle photo"
              name="vehiclePhoto"
              category="driver_vehicle"
              defaultUrl={profile?.vehiclePhotoUrl ?? null}
            />
            <ImageUploadField
              label="Licence disk"
              name="licenseDisk"
              category="driver_license_disk"
              defaultUrl={profile?.licenseDiskUrl ?? null}
            />
            <ImageUploadField
              label="Insurance document"
              name="insuranceDoc"
              category="driver_insurance"
              defaultUrl={profile?.insuranceDocumentUrl ?? null}
            />
          </div>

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

