"use client";

import { useState } from "react";

import InputNormal from "@/app/components/inputs/input-normal";
import InputTextArea from "@/app/components/inputs/input-textarea";

import {
  ModalWrapper,
  ModalHeader,
  ModalContent,
  ModalFooter,
} from "@/app/components/modal";

import { HsCodeType, upsertHsCode } from "@/app/services/hsCode.service";

type ModalHsCodeProps = {
  hsCode?: HsCodeType | null;
  onClose: () => void;
  onSuccess: () => Promise<void>;
};

type HsCodeFormData = {
  code: string;
  label: string;
  importDutyPercentage: string;
  vatPercentage: string;
  incomeTaxPercentage: string;
  borderRestriction: string;
  postBorderRestriction: string;
};

const initialForm: HsCodeFormData = {
  code: "",
  label: "",
  importDutyPercentage: "0",
  vatPercentage: "0",
  incomeTaxPercentage: "0",
  borderRestriction: "",
  postBorderRestriction: "",
};

export default function ModalHsCode({
  hsCode,
  onClose,
  onSuccess,
}: ModalHsCodeProps) {
  const isEdit = Boolean(hsCode);

  const [form, setForm] = useState<HsCodeFormData>(() => {
    if (!hsCode) return initialForm;

    return {
      code: hsCode.code,
      label: hsCode.label,
      importDutyPercentage: hsCode.importDutyPercentage,
      vatPercentage: hsCode.vatPercentage,
      incomeTaxPercentage: hsCode.incomeTaxPercentage,
      borderRestriction: hsCode.borderRestriction ?? "",
      postBorderRestriction: hsCode.postBorderRestriction ?? "",
    };
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateField<K extends keyof HsCodeFormData>(
    field: K,
    value: HsCodeFormData[K],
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

      await upsertHsCode({
        ...form,
        borderRestriction: form.borderRestriction || null,
        postBorderRestriction: form.postBorderRestriction || null,
      });

      await onSuccess();
      onClose();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan data HS Code.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ModalWrapper>
      <ModalHeader
        title={isEdit ? "Edit HS Code" : "Tambah HS Code"}
        onCloseModal={onClose}
      />

      <ModalContent className="space-y-4">
        <InputNormal
          title="Kode HS"
          value={form.code}
          onChange={(value) => updateField("code", value)}
          disabled={isEdit}
        />

        <InputTextArea
          title="Label"
          value={form.label}
          onChange={(value) => updateField("label", value)}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InputNormal
            title="Bea Masuk (%)"
            value={form.importDutyPercentage}
            onChange={(value) => updateField("importDutyPercentage", value)}
          />

          <InputNormal
            title="PPN (%)"
            value={form.vatPercentage}
            onChange={(value) => updateField("vatPercentage", value)}
          />

          <InputNormal
            title="PPh (%)"
            value={form.incomeTaxPercentage}
            onChange={(value) => updateField("incomeTaxPercentage", value)}
          />
        </div>

        <InputTextArea
          title="Restriksi Border"
          value={form.borderRestriction}
          onChange={(value) => updateField("borderRestriction", value)}
        />

        <InputTextArea
          title="Restriksi Post-Border"
          value={form.postBorderRestriction}
          onChange={(value) => updateField("postBorderRestriction", value)}
        />

        {error && <p className="text-sm text-red-500">{error}</p>}
      </ModalContent>

      <ModalFooter
        textYes={isEdit ? "Simpan Perubahan" : "Simpan"}
        disabled={isSaving}
        handleYes={handleSave}
        handleNo={onClose}
      />
    </ModalWrapper>
  );
}
