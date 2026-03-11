-- AlterTable
ALTER TABLE "DriverProfile" ADD COLUMN     "idDocumentUrl" TEXT,
ADD COLUMN     "insuranceDocumentUrl" TEXT,
ADD COLUMN     "licenseDiskUrl" TEXT,
ADD COLUMN     "profilePhotoUrl" TEXT,
ADD COLUMN     "selfieWithIdUrl" TEXT;

-- AlterTable
ALTER TABLE "PassengerProfile" ADD COLUMN     "profilePhotoUrl" TEXT,
ADD COLUMN     "selfieWithIdUrl" TEXT;
