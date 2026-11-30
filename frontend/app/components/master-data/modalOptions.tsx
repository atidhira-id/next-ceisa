"use client";

import { useState } from "react";
import InputNormal from "@/app/components/inputs/input-normal";
import {
  ModalWrapper,
  ModalHeader,
  ModalContent,
  ModalFooter,
} from "@/app/components/modal";
import {
  createOption,
  updateOption,
  type MasterOption,
} from "@/app/services/options.service";

type ModalOptionProps = {
  categoryCode: string;
  option?: MasterOption | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function ModalOption({
  categoryCode,
  option,
  onClose,
  onSuccess,
}: ModalOptionProps) {
  const isEdit = !!option;

  const [value, setValue] = useState(option?.value ?? "");
  const [label, setLabel] = useState(option?.label ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    if (!value.trim() || !label.trim()) {
      setError("Value dan label wajib diisi.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      const payload = {
        value: value.trim(),
        label: label.trim(),
      };

      if (isEdit && option) {
        await updateOption(option.id, payload);
      } else {
        await createOption(categoryCode, payload);
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan option.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ModalWrapper className="w-full max-w-lg">
      <ModalHeader
        title={isEdit ? "Edit Option" : "Tambah Option"}
        onCloseModal={onClose}
      />

      <ModalContent>
        <InputNormal
          title="Value"
          value={value}
          onChange={setValue}
          maxLength={100}
        />

        <InputNormal
          title="Label"
          value={label}
          onChange={setLabel}
          maxLength={200}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}
      </ModalContent>

      <ModalFooter
        textYes={isSaving ? "Menyimpan..." : "Simpan"}
        handleYes={handleSave}
        handleNo={onClose}
        disabled={isSaving}
      />
    </ModalWrapper>
  );
}
