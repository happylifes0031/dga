-- AlterTable
ALTER TABLE "Client" ADD COLUMN "adres" TEXT;
ALTER TABLE "Client" ADD COLUMN "fotoUrl" TEXT;
ALTER TABLE "Client" ADD COLUMN "geboortedatum" DATETIME;
ALTER TABLE "Client" ADD COLUMN "geslacht" TEXT DEFAULT 'ONBEKEND';
ALTER TABLE "Client" ADD COLUMN "notities" TEXT;
ALTER TABLE "Client" ADD COLUMN "telefoon" TEXT;

-- CreateTable
CREATE TABLE "Meting" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clientId" INTEGER NOT NULL,
    "datum" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lengteCm" INTEGER,
    "gewichtKg" REAL,
    "bmi" REAL,
    CONSTRAINT "Meting_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
