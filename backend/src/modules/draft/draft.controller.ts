import type { Request, Response, NextFunction } from "express";
import {
  getDrafts,
  getDraftById,
  createDraft,
  saveDraftSection,
  deleteDraft,
  saveItem,
} from "./draft.service";
import { AppError } from "../../utils/appError";
import { exportDraftExcel } from "./draft.export.service";
import {
  createDraftSchema,
  draftSectionSchema,
  draftSectionDataSchemas,
  updateDraftSectionSchema,
} from "./schemas/draft.schema";
import { draftItemSectionSchema, itemSchemas } from "./schemas/item.schema";

const sectionMessages = {
  header: "Data Header tidak valid.",
  entities: "Data Entitas tidak valid.",
  documents: "Data Dokumen tidak valid.",
  packages: "Data Kemasan tidak valid.",
  containers: "Data Kontainer tidak valid.",
  transport: "Data Pengangkut tidak valid.",
  transactions: "Data Transaksi tidak valid.",
  goods: "Data Barang tidak valid.",
  declarations: "Data Pernyataan tidak valid.",
};

export async function getDraftsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = res.locals.user.id;

    const drafts = await getDrafts(userId);

    return res.json({ data: drafts });
  } catch (error) {
    next(error);
  }
}

export async function getDraftByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !id) {
      throw new AppError("ID draft tidak valid.", 400);
    }

    const userId = res.locals.user.id;

    const draft = await getDraftById(id, userId);

    if (!draft) {
      throw new AppError("Draft tidak ditemukan.", 404);
    }

    return res.json({ data: draft });
  } catch (error) {
    next(error);
  }
}

export async function createDraftHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = res.locals.user.id;
    const { documentType, entityType } = req.body;
    const validation = createDraftSchema.safeParse({
      documentType,
      entityType,
    });

    if (!validation.success) {
      throw new AppError("Data draft tidak valid.", 400, {
        errors: validation.error.flatten(),
      });
    }

    const draft = await createDraft(
      userId,
      validation.data.documentType,
      validation.data.entityType,
    );

    return res.status(201).json({
      message: "Draft berhasil dibuat.",
      data: draft,
    });
  } catch (error) {
    next(error);
  }
}

export async function saveDraftSectionHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = req.params.id;
    const section = req.params.section;

    if (typeof id !== "string" || typeof section !== "string") {
      return res.status(400).json({
        message: "Parameter tidak valid.",
      });
    }

    const sectionValidation = draftSectionSchema.safeParse(section);
    if (!sectionValidation.success) {
      throw new AppError("Section draft tidak ditemukan.", 400);
    }

    const bodyValidation = updateDraftSectionSchema.safeParse({
      data: req.body?.data,
    });
    if (!bodyValidation.success) {
      throw new AppError("Data section tidak valid.", 400, {
        errors: bodyValidation.error.flatten(),
      });
    }

    const selectedSection = sectionValidation.data;
    const validation = draftSectionDataSchemas[selectedSection].safeParse(
      bodyValidation.data.data,
    );
    if (!validation.success) {
      throw new AppError(sectionMessages[selectedSection], 400, {
        errors: validation.error.issues,
      });
    }

    const userId = res.locals.user.id;

    const draft = await saveDraftSection(
      id,
      userId,
      selectedSection,
      validation.data,
    );

    return res.json({
      message: "Section draft berhasil disimpan.",
      data: draft,
    });
  } catch (error) {
    next(error);
  }
}

export async function saveItemHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = req.params.id;
    const section = req.params.section;

    if (typeof id !== "string" || typeof section !== "string") {
      throw new AppError("Parameter tidak valid.", 400);
    }

    const sectionValidation = draftItemSectionSchema.safeParse(section);
    if (!sectionValidation.success) {
      throw new AppError("Section item tidak valid.", 400);
    }

    const bodyValidation = updateDraftSectionSchema.safeParse({
      data: req.body?.data,
    });
    if (!bodyValidation.success) {
      throw new AppError("Data item tidak valid.", 400, {
        errors: bodyValidation.error.flatten(),
      });
    }

    const selectedSection = sectionValidation.data;
    const validation = itemSchemas[selectedSection].safeParse(
      bodyValidation.data.data,
    );
    if (!validation.success) {
      throw new AppError("Data item tidak valid.", 400, {
        errors: validation.error.issues,
      });
    }

    const userId = res.locals.user.id;

    const draft = await saveItem(id, userId, selectedSection, validation.data);

    return res.json({
      message: "Item draft berhasil disimpan.",
      data: draft,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteDraftHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !id) {
      throw new AppError("ID draft tidak valid.", 400);
    }

    const userId = res.locals.user.id;
    await deleteDraft(id, userId);

    return res.json({
      message: "Draft berhasil dihapus.",
    });
  } catch (error) {
    next(error);
  }
}

export async function exportDraftExcelHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      throw new AppError("Parameter ID tidak valid.", 400);
    }

    const userId = res.locals.user.id;

    const buffer = await exportDraftExcel(id, userId);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="draft-${id}.xlsx"`,
    );

    res.setHeader("Content-Length", buffer.length);

    return res.send(buffer);
  } catch (error) {
    next(error);
  }
}
