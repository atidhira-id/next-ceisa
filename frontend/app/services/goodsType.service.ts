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

export type GoodsTypesResponse = {
  data: GoodsTypeType[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export async function getGoodsTypes(
  params?: {
    page?: number;
    limit?: number;
    search?: string;
  },
  signal?: AbortSignal,
) {
  const query = new URLSearchParams();

  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);

  return api<ApiResponse<GoodsTypesResponse>>(
    `/api/goods-types?${query.toString()}`,
    { signal },
  );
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
