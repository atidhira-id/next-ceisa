"use client";

import { useState } from "react";
import InputNormal from "@/app/components/inputs/input-normal";
import InputSelect from "@/app/components/inputs/input-select";
import InputTextArea from "@/app/components/inputs/input-textarea";
import {
  ModalWrapper,
  ModalHeader,
  ModalContent,
  ModalFooter,
} from "@/app/components/modal";
import {
  SupplierType,
  SupplierPayload,
  createSupplier,
  updateSupplier,
} from "@/app/services/supplier.service";
import { useOptions } from "@/app/hooks/useOptions";

type ModalSupplierProps = {
  supplier?: SupplierType | null;
  onClose: () => void;
  onSuccess: () => Promise<void>;
};

type SupplierFormData = SupplierPayload;

const initialForm: SupplierFormData = {
  name: "",
  address: "",
  countryCode: "",
};

export default function ModalSupplier({
  supplier,
  onClose,
  onSuccess,
}: ModalSupplierProps) {
  const isEdit = Boolean(supplier);

  const [form, setForm] = useState<SupplierFormData>(() => {
    if (!supplier) return initialForm;

    return {
      name: supplier.name,
      address: supplier.address,
      countryCode: supplier.countryCode,
    };
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const countries = useOptions("COUNTRY");

  function updateField<K extends keyof SupplierFormData>(
    field: K,
    value: SupplierFormData[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSave() {
    try {
      setIsSaving(true);
      setError(null);

      if (isEdit && supplier) {
        await updateSupplier(supplier.id, form);
      } else {
        await createSupplier(form);
      }

      await onSuccess();
      onClose();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan data supplier.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ModalWrapper className="w-xl overflow-auto">
      <ModalHeader
        title={isEdit ? "Edit Supplier" : "Tambah Supplier"}
        onCloseModal={onClose}
      />

      <ModalContent className="space-y-4">
        <InputNormal
          title="Nama Supplier"
          value={form.name}
          onChange={(value) => updateField("name", value)}
        />

        <InputTextArea
          title="Alamat"
          value={form.address}
          onChange={(value) => updateField("address", value)}
        />

        <InputSelect
          label="Negara"
          value={form.countryCode}
          options={countries.options}
          onChange={(value) => updateField("countryCode", value)}
          disabled={countries.isLoading}
        />

        {countries.error && (
          <p className="text-sm text-red-500">{countries.error}</p>
        )}

        {error && <p className="text-sm text-red-500">{error}</p>}
      </ModalContent>

      <ModalFooter
        textYes={isEdit ? "Simpan Perubahan" : "Simpan"}
        disabled={isSaving || countries.isLoading}
        handleYes={handleSave}
        handleNo={onClose}
      />
    </ModalWrapper>
  );
}
