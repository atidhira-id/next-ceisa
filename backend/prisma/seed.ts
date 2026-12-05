import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { seedAdmin } from "./seeds/options/admin.seed";
import { seedOptions } from "./seeds/options/options.seed";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("Memulai proses seeding utama...");

  await seedAdmin(prisma);
  await seedOptions(prisma);

  console.log("Semua seed berhasil dijalankan!");
}

main()
  .catch((error) => {
    console.error("Seed utama gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
