import { api } from "@/app/lib/api";
import { ApiResponse } from "./draft.service";
import { HsCodeType } from "./hsCode.service";

export type GoodsTypeType = {
  code: string;
  label: string;
  hsCodeCode: string;
  hsCode: HsCodeType;
};

export type GoodsTypePayload = {
  code: string;
  label: string;
  hsCodeCode: string;
};

export async function getGoodsTypes(signal?: AbortSignal) {
  return api<ApiResponse<GoodsTypeType[]>>("/api/goods-types", {
    signal,
  });
}

export async function getGoodsTypeByCode(code: string, signal?: AbortSignal) {
  return api<ApiResponse<GoodsTypeType>>(
    `/api/goods-types/${encodeURIComponent(code)}`,
    { signal },
  );
}

export async function upsertGoodsType(data: GoodsTypePayload) {
  return api<ApiResponse<GoodsTypeType>>("/api/goods-types", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function deleteGoodsType(code: string) {
  return api<{ message: string }>(
    `/api/goods-types/${encodeURIComponent(code)}`,
    {
      method: "DELETE",
    },
  );
}
