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
  CompanyType,
  CompanyPayload,
  createCompany,
  updateCompany,
} from "@/app/services/company.service";

import { useOptions } from "@/app/hooks/useOptions";

type ModalCompanyProps = {
  company?: CompanyType | null;
  onClose: () => void;
  onSuccess: () => Promise<void>;
};

type CompanyFormData = CompanyPayload;

const initialForm: CompanyFormData = {
  identityTypeCode: "",
  identityNumber: "",
  name: "",
  address: "",
  apiTypeCode: "",
  apiNumber: "",
  statusCode: "",
  countryCode: "",
};

export default function ModalCompany({
  company,
  onClose,
  onSuccess,
}: ModalCompanyProps) {
  const isEdit = Boolean(company);

  const [form, setForm] = useState<CompanyFormData>(() => {
    if (!company) return initialForm;

    return {
      identityTypeCode: company.identityTypeCode,
      identityNumber: company.identityNumber,
      name: company.name,
      address: company.address,
      apiTypeCode: company.apiTypeCode,
      apiNumber: company.apiNumber,
      statusCode: company.statusCode,
      countryCode: company.countryCode,
    };
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const identityTypes = useOptions("IDENTITY_TYPE");
  const apiTypes = useOptions("API_TYPE");
  const entityStatuses = useOptions("ENTITY_STATUS");
  const countries = useOptions("COUNTRY");

  function updateField<K extends keyof CompanyFormData>(
    field: K,
    value: CompanyFormData[K],
  ) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function handleSave() {
    try {
      setIsSaving(true);
      setError(null);

      if (isEdit && company) {
        await updateCompany(company.id, form);
      } else {
        await createCompany(form);
      }

      await onSuccess();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan data perusahaan.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ModalWrapper className="w-xl overflow-auto">
      <ModalHeader
        title={isEdit ? "Edit Perusahaan" : "Tambah Perusahaan"}
        onCloseModal={onClose}
      />

      <ModalContent className="space-y-4">
        <InputSelect
          label="Jenis Identitas"
          value={form.identityTypeCode}
          options={identityTypes.options}
          onChange={(value) => updateField("identityTypeCode", value)}
        />

        <InputNormal
          title="Nomor Identitas"
          value={form.identityNumber}
          onChange={(value) => updateField("identityNumber", value)}
        />

        <InputNormal
          title="Nama Perusahaan"
          value={form.name}
          onChange={(value) => updateField("name", value)}
        />

        <InputTextArea
          title="Alamat"
          value={form.address}
          onChange={(value) => updateField("address", value)}
        />

        <InputSelect
          label="Jenis API"
          value={form.apiTypeCode}
          options={apiTypes.options}
          onChange={(value) => updateField("apiTypeCode", value)}
        />

        <InputNormal
          title="Nomor API"
          value={form.apiNumber}
          onChange={(value) => updateField("apiNumber", value)}
        />

        <InputSelect
          label="Status Perusahaan"
          value={form.statusCode}
          options={entityStatuses.options}
          onChange={(value) => updateField("statusCode", value)}
        />

        <InputSelect
          label="Negara"
          value={form.countryCode}
          options={countries.options}
          onChange={(value) => updateField("countryCode", value)}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}
      </ModalContent>

      <ModalFooter
        textYes="Simpan"
        textNo="Batal"
        disabled={isSaving}
        handleYes={handleSave}
        handleNo={onClose}
      />
    </ModalWrapper>
  );
}
