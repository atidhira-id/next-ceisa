import { api } from "@/app/lib/api";
import { ApiResponse } from "./draft.service";

export type CompanyType = {
  id: string;
  identityTypeCode: string;
  identityNumber: string;
  name: string;
  address: string;
  apiTypeCode: string;
  apiNumber: string;
  statusCode: string;
  countryCode: string;
};

export type CompanyPayload = Omit<CompanyType, "id">;

export type UpdateCompanyPayload = Partial<CompanyPayload>;

export async function getCompanies(signal?: AbortSignal) {
  return api<ApiResponse<CompanyType[]>>("/api/companies", { signal });
}

export async function getCompanyById(id: string, signal?: AbortSignal) {
  return api<ApiResponse<CompanyType>>(`/api/companies/${id}`, {
    signal,
  });
}

export async function createCompany(data: CompanyPayload) {
  return api<ApiResponse<CompanyType>>("/api/companies", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateCompany(id: string, data: UpdateCompanyPayload) {
  return api<ApiResponse<CompanyType>>(`/api/companies/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteCompany(id: string) {
  return api<{ message: string }>(`/api/companies/${id}`, {
    method: "DELETE",
  });
}
