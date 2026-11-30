import ExcelJS from "exceljs";
import path from "node:path";
import type { z } from "zod";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/appError";
import type { Draft, CostComponents } from "../../types/draft";
import { entitiesSchema } from "./schemas/sectionEntities.schema";
import { goodsSchema } from "./schemas/sectionGoods.schema";
import { finalizeSchema } from "./schemas/finalize.schema";
import { validateFinalizeCrossSections } from "./schemas/finalizeCross.schema";

type ExportDraft = Omit<Draft, "entities" | "goods"> & {
  entities: z.infer<typeof entitiesSchema>;
  goods: z.infer<typeof goodsSchema>;
};

type ExportGoodsItem = ExportDraft["goods"][number];
type NumericCostKey = {
  [Key in keyof CostComponents]: CostComponents[Key] extends number
    ? Key
    : never;
}[keyof CostComponents];

const templatePath = path.join(process.cwd(), "templates", "excel-ceisa.xlsx");

const additionalCostKeys = [
  "commissionsAndBrokerage",
  "packaging",
  "packing",
  "assists",
  "royalties",
  "proceeds",
  "freight",
  "loading",
  "insurance",
  "warranty",
] as const satisfies readonly NumericCostKey[];

const deductiveCostKeys = [
  "ownInterestCosts",
  "postImportCosts",
  "internalTaxes",
  "interest",
  "dividends",
] as const satisfies readonly NumericCostKey[];

const costFieldColumns = [
  ["C", "invoicePrice"],
  ["D", "indirectPayment"],
  ["E", "discount"],
  ["F", "commissionsAndBrokerage"],
  ["G", "packaging"],
  ["H", "packing"],
  ["I", "assists"],
  ["J", "royalties"],
  ["K", "proceeds"],
  ["L", "freight"],
  ["M", "loading"],
  ["N", "insurance"],
  ["O", "warranty"],
  ["P", "ownInterestCosts"],
  ["Q", "postImportCosts"],
  ["R", "internalTaxes"],
  ["S", "interest"],
  ["T", "dividends"],
] as const satisfies readonly (readonly [string, NumericCostKey])[];

export async function exportDraftExcel(
  draftId: string,
  userId: string,
): Promise<Buffer> {
  const record = await prisma.draft.findFirst({
    where: {
      id: draftId,
      createdById: userId,
    },
  });

  if (!record) {
    throw new AppError("Draft tidak ditemukan.", 404);
  }

  const validation = finalizeSchema.safeParse({
    header: record.header,
    entities: record.entities,
    documents: record.documents,
    packages: record.packages,
    containers: record.containers,
    transport: record.transport,
    transactions: record.transactions,
    goods: record.goods,
    declarations: record.declarations,
  });

  if (!validation.success) {
    throw new AppError(
      "Draft belum dapat diekspor karena data belum lengkap.",
      400,
      {
        errors: validation.error.issues.map((issue) => ({
          section: String(issue.path[0] ?? "draft"),
          field: issue.path.slice(1).map(String).join("."),
          message: issue.message,
        })),
      },
    );
  }

  const crossValidation = validateFinalizeCrossSections({
    documents: validation.data.documents,
    goods: validation.data.goods,
  });

  if (!crossValidation.success) {
    throw new AppError(
      "Draft belum dapat diekspor karena data belum lengkap.",
      400,
      { errors: crossValidation.errors },
    );
  }

  const draft: ExportDraft = {
    id: record.id,
    ajuNumber: record.ajuNumber,
    entityType: record.entityType,
    documentType: record.documentType,
    ...validation.data,
  };

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(templatePath);

  writeHeaderSheet(getWorksheet(workbook, "HEADER"), draft);
  writeEntitiesSheet(getWorksheet(workbook, "ENTITAS"), draft);
  writeDocumentsSheet(getWorksheet(workbook, "DOKUMEN"), draft);
  writeTransportSheet(getWorksheet(workbook, "PENGANGKUT"), draft);
  writePackagesSheet(getWorksheet(workbook, "KEMASAN"), draft);
  writeContainersSheet(getWorksheet(workbook, "KONTAINER"), draft);
  writeCostComponentsSheet(getWorksheet(workbook, "KOMPONENBIAYA"), draft);
  writeGoodsSheet(getWorksheet(workbook, "BARANG"), draft);
  writeGoodsTariffsSheet(getWorksheet(workbook, "BARANGTARIF"), draft);
  writeGoodsDocumentsSheet(getWorksheet(workbook, "BARANGDOKUMEN"), draft);
  writeLeviesSheet(getWorksheet(workbook, "PUNGUTAN"), draft);

  return Buffer.from(await workbook.xlsx.writeBuffer());
}

function getWorksheet(
  workbook: ExcelJS.Workbook,
  name: string,
): ExcelJS.Worksheet {
  const sheet = workbook.getWorksheet(name);
  if (!sheet) {
    throw new AppError(`Sheet ${name} tidak ditemukan di template Excel.`, 500);
  }

  return sheet;
}

function setCellValue(
  sheet: ExcelJS.Worksheet,
  address: string,
  value: unknown,
) {
  if (value === undefined || value === null || value === "") {
    return;
  }

  sheet.getCell(address).value =
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
      ? value
      : String(value);
}

function writeHeaderSheet(sheet: ExcelJS.Worksheet, draft: ExportDraft) {
  const row = 2;
  const { header, transport, transactions, declarations, goods } = draft;
  const costs = transactions.costComponents;

  setCellValue(sheet, `A${row}`, draft.ajuNumber);
  setCellValue(sheet, `B${row}`, draft.documentType);
  setCellValue(sheet, `C${row}`, header.customsOfficeCode);
  setCellValue(sheet, `H${row}`, header.importTypeCode);
  setCellValue(sheet, `L${row}`, header.pibType);
  setCellValue(sheet, `Q${row}`, header.paymentMethodCode);

  setCellValue(sheet, `AI${row}`, transport.customsSealTypeCode);
  setCellValue(sheet, `AJ${row}`, transport.customsSealNumber);
  setCellValue(sheet, `AK${row}`, transport.customsSealDate);
  setCellValue(sheet, `AL${row}`, transport.positionNumber1);
  setCellValue(
    sheet,
    `AM${row}`,
    `${transport.positionNumber2 ?? ""}${transport.positionNumber3 ?? ""}`,
  );
  setCellValue(sheet, `AO${row}`, transport.loadingPortCode);
  setCellValue(sheet, `AQ${row}`, transport.transitPortCode);
  setCellValue(sheet, `AR${row}`, header.destinationPortCode);
  setCellValue(sheet, `AT${row}`, transport.storagePlaceCode);
  setCellValue(sheet, `AY${row}`, transport.estimatedArrivalDate);

  setCellValue(sheet, `BJ${row}`, costs?.insuranceCode);
  setCellValue(sheet, `BK${row}`, costs?.insurance);
  setCellValue(sheet, `BP${row}`, costs?.freight);
  setCellValue(sheet, `BQ${row}`, costs?.invoicePrice);
  setCellValue(sheet, `BR${row}`, sumCosts(costs, additionalCostKeys));
  setCellValue(sheet, `BS${row}`, sumCosts(costs, deductiveCostKeys));
  setCellValue(sheet, `BW${row}`, transactions.exchangeRate);
  setCellValue(sheet, `CB${row}`, transactions.grossWeight);
  setCellValue(
    sheet,
    `CC${row}`,
    goods.reduce((total, item) => total + (item.netWeight ?? 0), 0),
  );
  setCellValue(sheet, `CE${row}`, declarations.place);
  setCellValue(sheet, `CF${row}`, declarations.date);
  setCellValue(sheet, `CG${row}`, declarations.name);
  setCellValue(sheet, `CH${row}`, declarations.position);
  setCellValue(sheet, `CI${row}`, transactions.currencyCode);
  setCellValue(sheet, `CJ${row}`, costs?.invoicePriceCode);
  setCellValue(sheet, `CN${row}`, transactions.transactionTypeCode);
  setCellValue(sheet, `DC${row}`, "T");
}

function sumCosts(
  costs: CostComponents | undefined,
  keys: readonly NumericCostKey[],
) {
  return keys.reduce((total, key) => total + (costs?.[key] ?? 0), 0);
}

function writeEntitiesSheet(sheet: ExcelJS.Worksheet, draft: ExportDraft) {
  const { importer, owner, sender, seller, npwp } = draft.entities;

  writeIdentityEntity(sheet, draft.ajuNumber, 2, 1, importer, undefined, true);
  writeIdentityEntity(sheet, draft.ajuNumber, 3, 7, owner, owner.affiliation);
  writeSupplierEntity(sheet, draft.ajuNumber, 4, 9, sender);
  writeSupplierEntity(sheet, draft.ajuNumber, 5, 10, seller);
  writeIdentityEntity(sheet, draft.ajuNumber, 6, 11, npwp);
}

function writeIdentityEntity(
  sheet: ExcelJS.Worksheet,
  ajuNumber: string,
  row: number,
  typeCode: number,
  entity: ExportDraft["entities"]["importer"],
  affiliation?: string,
  includeImporterDetails = false,
) {
  setCellValue(sheet, `A${row}`, ajuNumber);
  setCellValue(sheet, `B${row}`, typeCode);
  setCellValue(sheet, `C${row}`, typeCode);
  setCellValue(sheet, `D${row}`, entity.identityNumberCode);
  setCellValue(
    sheet,
    `E${row}`,
    entity.identityNumber ? `${entity.identityNumber}${"0".repeat(6)}` : "",
  );
  setCellValue(sheet, `F${row}`, entity.name);
  setCellValue(sheet, `G${row}`, entity.address);
  if (includeImporterDetails) {
    setCellValue(sheet, `H${row}`, entity.api);
    setCellValue(sheet, `I${row}`, entity.apiCode);
    setCellValue(sheet, `J${row}`, entity.statusCode);
  }
  setCellValue(sheet, `M${row}`, "ID");
  setCellValue(sheet, `P${row}`, affiliation);
}

function writeSupplierEntity(
  sheet: ExcelJS.Worksheet,
  ajuNumber: string,
  row: number,
  typeCode: number,
  entity: ExportDraft["entities"]["sender"],
) {
  setCellValue(sheet, `A${row}`, ajuNumber);
  setCellValue(sheet, `B${row}`, typeCode);
  setCellValue(sheet, `C${row}`, typeCode);
  setCellValue(sheet, `F${row}`, entity.name);
  setCellValue(sheet, `G${row}`, entity.address);
  setCellValue(sheet, `M${row}`, entity.countryCode);
}

function writeDocumentsSheet(sheet: ExcelJS.Worksheet, draft: ExportDraft) {
  draft.documents.forEach((document, index) => {
    const row = index + 2;
    setCellValue(sheet, `A${row}`, draft.ajuNumber);
    setCellValue(sheet, `B${row}`, document.series);
    setCellValue(sheet, `C${row}`, document.documentCode);
    setCellValue(sheet, `D${row}`, document.documentNumber);
    setCellValue(sheet, `E${row}`, document.documentDate);
    setCellValue(sheet, `F${row}`, document.facilityCode);
    setCellValue(sheet, `G${row}`, document.permissionCode);
  });
}

function writeTransportSheet(sheet: ExcelJS.Worksheet, draft: ExportDraft) {
  const row = 2;
  const transport = draft.transport;
  setCellValue(sheet, `A${row}`, draft.ajuNumber);
  setCellValue(sheet, `B${row}`, 1);
  setCellValue(sheet, `C${row}`, transport.transportModeCode);
  setCellValue(sheet, `D${row}`, transport.conveyanceName);
  setCellValue(sheet, `E${row}`, transport.voyageNumber);
  setCellValue(sheet, `F${row}`, transport.flagCode);
}

function writePackagesSheet(sheet: ExcelJS.Worksheet, draft: ExportDraft) {
  draft.packages.forEach((item, index) => {
    const row = index + 2;
    setCellValue(sheet, `A${row}`, draft.ajuNumber);
    setCellValue(sheet, `B${row}`, item.series);
    setCellValue(sheet, `C${row}`, item.packageCode);
    setCellValue(sheet, `D${row}`, item.quantity);
    setCellValue(sheet, `E${row}`, item.brand);
    setCellValue(sheet, `F${row}`, item.sealNumber);
  });
}

function writeContainersSheet(sheet: ExcelJS.Worksheet, draft: ExportDraft) {
  draft.containers.forEach((item, index) => {
    const row = index + 2;
    setCellValue(sheet, `A${row}`, draft.ajuNumber);
    setCellValue(sheet, `B${row}`, item.series);
    setCellValue(sheet, `C${row}`, item.containerNumber);
    setCellValue(sheet, `D${row}`, item.containerSizeCode);
    setCellValue(sheet, `E${row}`, item.containerTypeCode);
    setCellValue(sheet, `F${row}`, item.containerCategoryCode);
    setCellValue(sheet, `G${row}`, item.sealNumber);
  });
}

function writeCostComponentsSheet(
  sheet: ExcelJS.Worksheet,
  draft: ExportDraft,
) {
  const costs = draft.transactions.costComponents;

  setCellValue(sheet, "A2", draft.ajuNumber);
  setCellValue(sheet, "B2", "1");
  costFieldColumns.forEach(([column, key]) => {
    setCellValue(sheet, `${column}2`, costs?.[key] ?? 0);
    setCellValue(sheet, `${column}3`, 0);
  });

  setCellValue(sheet, "A3", draft.ajuNumber);
  setCellValue(sheet, "B3", "2");
}

function writeGoodsSheet(sheet: ExcelJS.Worksheet, draft: ExportDraft) {
  draft.goods.forEach((item, index) => {
    const row = index + 2;
    setCellValue(sheet, `A${row}`, draft.ajuNumber);
    setCellValue(sheet, `B${row}`, item.series);
    setCellValue(sheet, `C${row}`, item.hsCode);
    setCellValue(sheet, `D${row}`, item.itemCode);
    setCellValue(sheet, `E${row}`, item.description);
    setCellValue(sheet, `F${row}`, item.brand);
    setCellValue(sheet, `G${row}`, item.type);
    setCellValue(sheet, `H${row}`, item.size);
    setCellValue(sheet, `I${row}`, item.otherSpecifications);
    setCellValue(sheet, `J${row}`, item.unitCode);
    setCellValue(sheet, `K${row}`, item.quantity);
    setCellValue(sheet, `L${row}`, item.packageTypeCode);
    setCellValue(sheet, `M${row}`, item.packageQuantity);
    setCellValue(sheet, `T${row}`, item.netWeight);
    setCellValue(sheet, `Z${row}`, item.invoicePrice);
    setCellValue(
      sheet,
      `AJ${row}`,
      item.quantity ? (item.invoicePrice ?? 0) / item.quantity : 0,
    );
    setCellValue(sheet, `AU${row}`, draft.transactions.transactionTypeCode);
    setCellValue(sheet, `AX${row}`, item.condition);
    setCellValue(sheet, `AY${row}`, item.countryOfOrigin);
    setCellValue(sheet, `BP${row}`, item.valuationMethod);
    setCellValue(sheet, `BQ${row}`, item.reason);
    setCellValue(sheet, `BR${row}`, item.differenceStatement);
  });
}

function writeGoodsTariffsSheet(sheet: ExcelJS.Worksheet, draft: ExportDraft) {
  const taxTypes = [
    {
      code: "BM",
      payment: (item: ExportGoodsItem) => item.importDutyPayment,
      percentage: (item: ExportGoodsItem) => item.importDutyPercentage,
    },
    {
      code: "PPN",
      payment: (item: ExportGoodsItem) => item.vatPayment,
      percentage: (item: ExportGoodsItem) => item.vatPercentage,
    },
    {
      code: "PPH",
      payment: (item: ExportGoodsItem) => item.incomeTaxPayment,
      percentage: (item: ExportGoodsItem) => item.incomeTaxPercentage,
    },
  ] as const;

  draft.goods.forEach((item, index) => {
    const firstRow = index * taxTypes.length + 2;
    taxTypes.forEach((tax, taxIndex) => {
      const row = firstRow + taxIndex;
      const payment = tax.payment(item);
      setCellValue(sheet, `A${row}`, draft.ajuNumber);
      setCellValue(sheet, `B${row}`, item.series);
      setCellValue(sheet, `C${row}`, tax.code);
      setCellValue(sheet, `D${row}`, payment);
      setCellValue(sheet, `E${row}`, tax.percentage(item));
      setCellValue(sheet, `F${row}`, payment);
      setCellValue(sheet, `K${row}`, item.unitCode);
      setCellValue(sheet, `L${row}`, item.quantity);
    });
  });
}

function writeGoodsDocumentsSheet(
  sheet: ExcelJS.Worksheet,
  draft: ExportDraft,
) {
  const documentSeriesByNumber = new Map<string, number>();
  draft.documents.forEach((document) => {
    if (!documentSeriesByNumber.has(document.documentNumber)) {
      documentSeriesByNumber.set(document.documentNumber, document.series);
    }
  });

  let row = 2;
  draft.goods.forEach((item) => {
    item.documents?.forEach((document) => {
      setCellValue(sheet, `A${row}`, draft.ajuNumber);
      setCellValue(sheet, `B${row}`, item.series);
      setCellValue(
        sheet,
        `C${row}`,
        documentSeriesByNumber.get(document.documentNumber) ?? "",
      );
      setCellValue(sheet, `D${row}`, document.documentSequence);
      row += 1;
    });
  });
}

function writeLeviesSheet(sheet: ExcelJS.Worksheet, draft: ExportDraft) {
  const totals = calculateLevies(draft);
  const rows = [
    ["BM", totals.bm],
    ["PPH", totals.pph],
    ["PPN", totals.ppn],
  ] as const;

  rows.forEach(([code, amount], index) => {
    const row = index + 2;
    setCellValue(sheet, `A${row}`, draft.ajuNumber);
    setCellValue(sheet, `B${row}`, "1");
    setCellValue(sheet, `C${row}`, code);
    setCellValue(sheet, `D${row}`, amount);
  });
}

function calculateLevies(draft: ExportDraft) {
  const costs = draft.transactions.costComponents;
  const exchangeRate = draft.transactions.exchangeRate ?? 0;
  const insurance = costs?.insurance ?? 0;
  const freight = costs?.freight ?? 0;

  return draft.goods.reduce(
    (totals, item) => {
      const customsValue =
        exchangeRate * ((item.invoicePrice ?? 0) + insurance + freight);
      const importDuty =
        Math.ceil(
          (customsValue * (item.importDutyPercentage ?? 0)) / 100 / 1000,
        ) * 1000;
      const vat =
        Math.ceil(
          ((customsValue + importDuty) * (item.vatPercentage ?? 0)) / 100 / 100,
        ) * 100;
      const incomeTax =
        Math.ceil(
          ((customsValue + importDuty) * (item.incomeTaxPercentage ?? 0)) /
            100 /
            100,
        ) * 100;

      totals.bm += importDuty;
      totals.ppn += vat;
      totals.pph += incomeTax;
      return totals;
    },
    { bm: 0, ppn: 0, pph: 0 },
  );
}
