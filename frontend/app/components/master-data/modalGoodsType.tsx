"use client";

import { useState } from "react";
import {
  GoodsTypePayload,
  GoodsTypeType,
  upsertGoodsType,
} from "@/app/services/goodsType.service";
import { useHsCodes } from "@/app/hooks/useHsCode";

import InputNormal from "@/app/components/inputs/input-normal";
import InputSelect from "@/app/components/inputs/input-select";
import {
  ModalWrapper,
  ModalHeader,
  ModalContent,
  ModalFooter,
} from "@/app/components/modal";
import { ApiError } from "@/app/lib/api";

type ModalGoodsTypeProps = {
  data?: GoodsTypeType | null;
  onClose: () => void;
  onSuccess: () => Promise<void>;
};

export default function ModalGoodsType({
  data,
  onClose,
  onSuccess,
}: ModalGoodsTypeProps) {
  const isEdit = !!data;

  const [form, setForm] = useState<GoodsTypePayload>(() => ({
    code: data?.code ?? "",
    label: data?.label ?? "",
    hsCodeCode: data?.hsCodeCode ?? data?.hsCode.code ?? "",
  }));

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    hsCodeOptions,
    loading: hsCodeLoading,
    error: hsCodeError,
  } = useHsCodes();

  function updateForm<K extends keyof GoodsTypePayload>(
    key: K,
    value: GoodsTypePayload[K],
  ) {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  async function handleSave() {
    try {
      setIsSaving(true);
      setError(null);

      await upsertGoodsType(form);
      await onSuccess();
      onClose();
    } catch (error) {
      setError(
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Gagal menyimpan tipe barang.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ModalWrapper>
      <ModalHeader
        title={isEdit ? "Edit Tipe Barang" : "Tambah Tipe Barang"}
        onCloseModal={onClose}
      />

      <ModalContent>
        <div className="flex flex-col gap-4">
          <InputNormal
            title="Kode Tipe Barang"
            value={form.code}
            onChange={(value) => updateForm("code", value)}
            disabled={isEdit}
          />

          <InputNormal
            title="Nama Tipe Barang"
            value={form.label}
            onChange={(value) => updateForm("label", value)}
          />

          <InputSelect
            label="HS Code"
            value={form.hsCodeCode}
            options={hsCodeOptions}
            onChange={(value) => updateForm("hsCodeCode", value)}
            disabled={hsCodeLoading || hsCodeOptions.length === 0}
          />

          {hsCodeLoading && (
            <p className="text-sm text-gray-500">Memuat data HS Code...</p>
          )}

          {hsCodeError && <p className="text-sm text-red-500">{hsCodeError}</p>}

          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </ModalContent>

      <ModalFooter
        textYes="Simpan"
        textNo="Batal"
        handleYes={handleSave}
        handleNo={onClose}
        disabled={
          isSaving ||
          !form.code.trim() ||
          !form.label.trim() ||
          !form.hsCodeCode ||
          hsCodeLoading ||
          hsCodeOptions.length === 0
        }
      />
    </ModalWrapper>
  );
}
