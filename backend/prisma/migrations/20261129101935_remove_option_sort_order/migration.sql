/*
  Warnings:

  - You are about to drop the `MasterOption` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "MasterOption" DROP CONSTRAINT "MasterOption_categoryId_fkey";

-- DropTable
DROP TABLE "MasterOption";

-- CreateTable
CREATE TABLE "Option" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Option_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Option_categoryId_idx" ON "Option"("categoryId");

-- CreateIndex
CREATE INDEX "Option_isActive_idx" ON "Option"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Option_categoryId_value_key" ON "Option"("categoryId", "value");

-- AddForeignKey
ALTER TABLE "Option" ADD CONSTRAINT "Option_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "OptionCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
