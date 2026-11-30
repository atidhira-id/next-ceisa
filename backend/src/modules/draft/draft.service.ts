import { prisma } from "../../config/prisma";
import { Prisma } from "../../generated/prisma/client";
import { generateAjuNumber } from "./ajuNumber.service";
import type { DraftItemData, DraftItemSection } from "./schemas/item.schema";
import { Draft } from "../../types/draft";
import type { DraftSection, DraftSectionData } from "./schemas/draft.schema";
import { AppError } from "../../utils/appError";

const initialData: Partial<Draft> = {
  header: {},

  entities: {
    importer: {},
    owner: { affiliation: "" },
    npwp: {},
    sender: {},
    seller: {},
  },

  documents: [],
  packages: [],
  containers: [],
  transport: {},
  transactions: {},
  goods: [],

  declarations: {
    place: "JAKARTA",
    date: new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
    }).format(new Date()),
    name: "",
    position: "",
  },
};

export async function getDrafts(userId: string) {
  return prisma.draft.findMany({
    where: {
      createdById: userId,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
}

export async function getDraftById(id: string, userId: string) {
  return prisma.draft.findFirst({
    where: {
      id,
      createdById: userId,
    },
  });
}

export async function createDraft(
  userId: string,
  documentType: string,
  entityType: string,
) {
  const ajuNumber = await generateAjuNumber();

  return prisma.draft.create({
    data: {
      ajuNumber,
      documentType,
      entityType,
      createdById: userId,
      ...initialData,
    },
  });
}

export async function saveDraftSection(
  id: string,
  userId: string,
  section: DraftSection,
  data: DraftSectionData,
) {
  // Check if draft exist
  const draft = await prisma.draft.findFirst({
    where: {
      id,
      createdById: userId,
    },
    select: {
      id: true,
    },
  });
  if (!draft) {
    throw new AppError("Draft tidak ditemukan.", 404);
  }

  // Update section data in draft
  return prisma.draft.update({
    where: {
      id,
    },
    data: {
      [section]: data,
    },
  });
}

export async function saveItem(
  id: string,
  userId: string,
  section: DraftItemSection,
  itemData: DraftItemData,
) {
  // Check if draft exist
  const draft = await prisma.draft.findFirst({
    where: {
      id,
      createdById: userId,
    },
  });
  if (!draft) {
    throw new AppError("Draft tidak ditemukan.", 404);
  }

  // Get current items in selected section
  const currentItems = draft[section];
  if (currentItems !== null && !Array.isArray(currentItems)) {
    throw new AppError("Format data item pada draft tidak valid.", 500);
  }

  const items: Prisma.JsonValue[] = Array.isArray(currentItems)
    ? [...currentItems]
    : [];

  // Check item position based on series
  const existingIndex = items.findIndex(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      !Array.isArray(item) &&
      "series" in item &&
      item.series === itemData.series,
  );

  // Update item if exist, add new item if not
  if (existingIndex >= 0) {
    items[existingIndex] = itemData as Prisma.JsonObject;
  } else {
    items.push(itemData as Prisma.JsonObject);
  }

  // Update item list in draft
  return prisma.draft.update({
    where: {
      id,
    },
    data: {
      [section]: items as Prisma.InputJsonArray,
    },
  });
}

export async function deleteDraft(id: string, userId: string) {
  const draft = await prisma.draft.findFirst({
    where: {
      id,
      createdById: userId,
    },
    select: {
      id: true,
    },
  });

  if (!draft) {
    throw new AppError("Draft tidak ditemukan.", 404);
  }

  await prisma.draft.delete({
    where: {
      id,
    },
  });

  return true;
}
