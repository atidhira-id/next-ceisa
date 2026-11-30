import { api } from "../lib/api";

export type OptionCategory = {
  id: string;
  code: string;
  name: string;
  description: string | null;
};

export type MasterOption = {
  id: string;
  value: string;
  label: string;
  isActive: boolean;
};

export type CreateOptionPayload = {
  value: string;
  label: string;
};

export type UpdateOptionPayload = Partial<CreateOptionPayload> & {
  isActive?: boolean;
};

// Get all categories
export async function getOptionCategories(): Promise<OptionCategory[]> {
  const response = await api<{ data: OptionCategory[] }>(
    "/api/options/categories",
  );

  return response.data;
}

// Get options by category
export async function getOptions(
  categoryCode: string,
  activeOnly = false,
  signal?: AbortSignal,
): Promise<MasterOption[]> {
  const response = await api<{ data: MasterOption[] }>(
    `/api/options/categories/${categoryCode}/items?activeOnly=${activeOnly}`,
    { signal },
  );

  return response.data;
}

// Create option
export async function createOption(
  categoryCode: string,
  payload: CreateOptionPayload,
): Promise<MasterOption> {
  const response = await api<{ data: MasterOption }>(
    `/api/options/categories/${categoryCode}/items`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );

  return response.data;
}

// Update option
export async function updateOption(
  id: string,
  payload: UpdateOptionPayload,
): Promise<MasterOption> {
  const response = await api<{ data: MasterOption }>(
    `/api/options/items/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );

  return response.data;
}

// Deactivate option
export async function deleteOption(id: string): Promise<void> {
  await api<{ message: string }>(`/api/options/items/${id}`, {
    method: "DELETE",
  });
}
