import { z } from "zod";
import { headerSchema } from "./sectionHeader.schema";
import { entitiesSchema } from "./sectionEntities.schema";
import { documentsSchema } from "./sectionDocuments.schema";
import { packagesSchema } from "./sectionPackages.schema";
import { containersSchema } from "./sectionContainers.schema";
import { transportSchema } from "./sectionTransport.schema";
import { transactionSchema } from "./sectionTransaction.schema";
import { goodsSchema } from "./sectionGoods.schema";
import { declarationsSchema } from "./sectionDeclarations.schema";

export const createDraftSchema = z.object({
  documentType: z.string().trim().min(1, "Kode Dokumen wajib tersedia."),
  entityType: z.string().trim().min(1, "Jenis Entitas wajib tersedia."),
});

export const updateDraftSectionSchema = z.object({
  data: z.union([z.record(z.string(), z.unknown()), z.array(z.unknown())]),
});

export const draftSectionSchema = z.enum([
  "header",
  "entities",
  "documents",
  "packages",
  "containers",
  "transport",
  "transactions",
  "goods",
  "declarations",
]);

export type DraftSection = z.infer<typeof draftSectionSchema>;

export const draftSectionDataSchemas = {
  header: headerSchema,
  entities: entitiesSchema,
  documents: documentsSchema,
  packages: packagesSchema,
  containers: containersSchema,
  transport: transportSchema,
  transactions: transactionSchema,
  goods: goodsSchema,
  declarations: declarationsSchema,
} as const;

export type DraftSectionData = z.infer<
  (typeof draftSectionDataSchemas)[DraftSection]
>;
