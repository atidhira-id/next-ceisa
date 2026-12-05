import { PrismaClient } from "../../src/generated/prisma/client";
import { options } from "../../data/options/options";

import { optionsDraft } from "../../data/options/optionsDraft";
import { optionsHeader } from "../../data/options/optionsHeader";
import { optionsEntities } from "../../data/options/optionsEntities";
import { optionsDocument } from "../../data/options/optionsDocument";
import { optionsTransport } from "../../data/options/optionsTransport";
import { optionsPackageContainer } from "../../data/options/optionsPackage";
import { optionsTransaction } from "../../data/options/optionsTransaction";
import { optionsGoods } from "../../data/options/optionsGoods";

export const allOptions = {
  ...optionsDraft,
  ...optionsHeader,
  ...optionsEntities,
  ...optionsDocument,
  ...optionsTransport,
  ...optionsPackageContainer,
  ...optionsTransaction,
  ...optionsGoods,
};

export async function seedOptions(prisma: PrismaClient) {
  console.log("Memulai seed Option Category...");

  for (const option of options) {
    const existing = await prisma.optionCategory.findFirst({
      where: {
        code: option.code,
      },
    });

    if (existing) {
      await prisma.optionCategory.update({
        where: { code: existing.code },
        data: option,
      });
    } else {
      await prisma.optionCategory.create({
        data: option,
      });
    }
  }

  console.log("Seed Option Category selesai.");

  console.log("Memulai seed Option...");
  for (const [categoryCode, options] of Object.entries(allOptions)) {
    const category = await prisma.optionCategory.findUnique({
      where: {
        code: categoryCode,
      },
    });

    if (!category) {
      throw new Error(`Kategori ${categoryCode} tidak ditemukan.`);
    }

    for (const [index, option] of options.entries()) {
      await prisma.option.upsert({
        where: {
          categoryId_value: {
            categoryId: category.id,
            value: option.value,
          },
        },
        update: {
          label: option.label,
        },
        create: {
          categoryId: category.id,
          value: option.value,
          label: option.label,
        },
      });
    }
  }
}
