-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Material" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "barcode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "stock" INTEGER NOT NULL,
    "unit" TEXT NOT NULL,
    "minLimit" INTEGER NOT NULL,
    "criticalLimit" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "price" REAL NOT NULL DEFAULT 0.0,
    "image" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Material" ("barcode", "category", "createdAt", "criticalLimit", "id", "image", "minLimit", "name", "status", "stock", "unit", "updatedAt") SELECT "barcode", "category", "createdAt", "criticalLimit", "id", "image", "minLimit", "name", "status", "stock", "unit", "updatedAt" FROM "Material";
DROP TABLE "Material";
ALTER TABLE "new_Material" RENAME TO "Material";
CREATE UNIQUE INDEX "Material_barcode_key" ON "Material"("barcode");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
