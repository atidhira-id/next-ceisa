import { api } from "@/app/lib/api";
import { ApiResponse } from "./draft.service";

export type SupplierType = {
  id: string;
  name: string;
  address: string;
  countryCode: string;
};

export type SupplierPayload = Omit<SupplierType, "id">;
export type UpdateSupplierPayload = Partial<SupplierPayload>;

export async function getSuppliers(signal?: AbortSignal) {
  return api<ApiResponse<SupplierType[]>>("/api/supplier", {
    signal,
  });
}

export async function getSupplierById(id: string, signal?: AbortSignal) {
  return api<ApiResponse<SupplierType>>(`/api/supplier/${id}`, {
    signal,
  });
}

export async function createSupplier(data: SupplierPayload) {
  return api<ApiResponse<SupplierType>>("/api/supplier", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateSupplier(id: string, data: UpdateSupplierPayload) {
  return api<ApiResponse<SupplierType>>(`/api/supplier/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteSupplier(id: string) {
  return api<{ message: string }>(`/api/supplier/${id}`, {
    method: "DELETE",
  });
}
