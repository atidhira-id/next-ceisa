"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import {
  Download,
  LoaderCircle,
  SquareArrowOutUpRight,
  Trash,
  X,
} from "lucide-react";
import { ApiError } from "@/app/lib/api";
import { formatDateIndonesian } from "@/app/lib/utils";
import { DraftResponse, exportDraft } from "@/app/services/draft.service";
import { NormalButton } from "@/app/components/buttons";

type DocumentTableContentProps = {
  drafts: DraftResponse[];
  visibleDrafts: DraftResponse[];
  firstItemIndex: number;
  onDelete: (nomorAju: string) => void;
};

type TDProps = {
  children?: React.ReactNode;
  className?: string;
  colSpan?: number;
};

type ExportError = {
  message: string;
  details: string[];
};

function TD({ children, className = "", colSpan }: TDProps) {
  return (
    <td
      colSpan={colSpan}
      className={`px-4 py-3 align-middle text-slate-700 ${className}`}
    >
      {children}
    </td>
  );
}

function ExportErrorModal({
  error,
  onClose,
}: {
  error: ExportError;
  onClose: () => void;
}) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="export-error-title"
        aria-describedby="export-error-message"
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-sm border border-slate-200 bg-white shadow-2xl shadow-slate-950/20"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2
            id="export-error-title"
            className="text-xl font-bold tracking-tight text-slate-800"
          >
            Gagal mengekspor draft
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pesan error"
            className="flex size-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 space-y-4 overflow-y-auto px-6 py-5">
          <p id="export-error-message" className="text-sm text-slate-700">
            {error.message}
          </p>
          {error.details.length > 0 && (
            <ul className="list-inside list-disc space-y-2 rounded-sm border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error.details.map((detail, index) => (
                <li key={`${detail}-${index}`}>{detail}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex shrink-0 justify-end border-t border-slate-200 bg-slate-50 px-5 py-4">
          <NormalButton onClick={onClose}>Tutup</NormalButton>
        </div>
      </section>
    </div>,
    document.body,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export default function DocumentTableContent({
  drafts,
  visibleDrafts,
  firstItemIndex,
  onDelete,
}: DocumentTableContentProps) {
  const [exportingDraftId, setExportingDraftId] = useState<string | null>(null);
  const [exportError, setExportError] = useState<ExportError | null>(null);

  async function handleExport(draft: DraftResponse) {
    try {
      setExportingDraftId(draft.id);
      const file = await exportDraft(draft.id);
      const downloadUrl = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `draft-${draft.id}.xlsx`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal mengekspor draft.";
      const validationErrors =
        error instanceof ApiError && Array.isArray(error.errors)
          ? error.errors
              .map((item) => {
                if (!isRecord(item)) return "";

                const location = [item.section, item.field]
                  .filter(
                    (part): part is string =>
                      typeof part === "string" && part.length > 0,
                  )
                  .join(".");

                return [
                  location,
                  typeof item.message === "string" ? item.message : "",
                ]
                  .filter(Boolean)
                  .join(": ");
              })
              .filter(Boolean)
          : [];
      setExportError({ message, details: validationErrors });
    } finally {
      setExportingDraftId(null);
    }
  }

  return (
    <>
      <tbody className="divide-y divide-slate-100">
        {visibleDrafts.map((document, index) => (
          <tr
            key={document.id}
            className="transition-colors hover:bg-slate-50"
          >
            <TD className="text-center tabular-nums text-slate-500">
              {firstItemIndex + index + 1}
            </TD>

            <TD className="whitespace-nowrap font-medium text-slate-800">
              {document.ajuNumber}
            </TD>

            <TD>{document.documentType}</TD>

            <TD>{document.entityType}</TD>

            <TD className="whitespace-nowrap text-slate-600">
              {formatDateIndonesian(document.createdAt)}
            </TD>

            <TD className="whitespace-nowrap text-slate-600">
              {formatDateIndonesian(document.updatedAt)}
            </TD>

            <TD>
              <div className="flex items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => void handleExport(document)}
                  disabled={exportingDraftId !== null}
                  aria-label={`Ekspor draft ${document.id}`}
                  title="Ekspor draft ke Excel"
                  className="inline-flex size-8 items-center justify-center rounded-lg text-emerald-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-wait disabled:opacity-50"
                >
                  {exportingDraftId === document.id ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Download size={17} />
                  )}
                </button>

                <Link
                  href={`/dokumen-pabean/${encodeURIComponent(document.id)}`}
                  aria-label={`Buka dokumen ${document.id}`}
                  title="Buka dokumen"
                  className="inline-flex size-8 items-center justify-center rounded-lg text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
                >
                  <SquareArrowOutUpRight size={17} />
                </Link>

                <button
                  type="button"
                  onClick={() => onDelete(document.id)}
                  aria-label={`Hapus draft ${document.id}`}
                  title="Hapus draft"
                  className="inline-flex size-8 items-center justify-center rounded-lg text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash size={17} />
                </button>
              </div>
            </TD>
          </tr>
        ))}

        {visibleDrafts.length === 0 && (
          <tr>
            <TD colSpan={7} className="py-10 text-center text-slate-400">
              {drafts.length === 0
                ? "Belum ada dokumen."
                : "Tidak ada dokumen yang sesuai dengan filter."}
            </TD>
          </tr>
        )}
      </tbody>
      {exportError && (
        <ExportErrorModal
          error={exportError}
          onClose={() => setExportError(null)}
        />
      )}
    </>
  );
}
