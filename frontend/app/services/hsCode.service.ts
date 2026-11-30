import { api } from "@/app/lib/api";
import { ApiResponse } from "./draft.service";

export type HsCodeType = {
  code: string;
  label: string;
  importDutyPercentage: string;
  vatPercentage: string;
  incomeTaxPercentage: string;
  borderRestriction: string | null;
  postBorderRestriction: string | null;
};

export type HsCodePayload = Omit<HsCodeType, "code"> & {
  code: string;
};

export async function getHsCodes(signal?: AbortSignal) {
  return api<ApiResponse<HsCodeType[]>>("/api/hs-codes", {
    signal,
  });
}

export async function getHsCodeByCode(code: string, signal?: AbortSignal) {
  return api<ApiResponse<HsCodeType>>(
    `/api/hs-codes/${encodeURIComponent(code)}`,
    { signal },
  );
}

export async function upsertHsCode(data: HsCodePayload) {
  return api<ApiResponse<HsCodeType>>("/api/hs-codes", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function deleteHsCode(code: string) {
  return api<{ message: string }>(`/api/hs-codes/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
}
