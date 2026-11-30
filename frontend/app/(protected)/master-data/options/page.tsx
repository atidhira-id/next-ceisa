"use client";

import { useState } from "react";
import { useOptionManagement } from "@/app/hooks/useOptionsManagement";
import {
  deleteOption,
  updateOption,
  type MasterOption,
} from "@/app/services/options.service";

import InputWrapper from "@/app/components/inputs/input-wrapper";
import ModalOption from "@/app/components/master-data/modalOptions";
import { NormalButton } from "@/app/components/buttons";
import { Plus, Pencil, Trash2, RotateCcw } from "lucide-react";

export default function OptionsPage() {
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    options,
    isLoadingCategories,
    isLoadingOptions,
    error,
    refreshOptions,
  } = useOptionManagement();

  const [selectedOption, setSelectedOption] = useState<MasterOption | null>(
    null,
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const currentCategory = categories.find(
    (category) => category.code === selectedCategory,
  );

  function openAddModal() {
    setSelectedOption(null);
    setIsModalOpen(true);
  }

  function openEditModal(option: MasterOption) {
    setSelectedOption(option);
    setIsModalOpen(true);
  }

  async function handleToggleStatus(option: MasterOption) {
    const action = option.isActive ? "menonaktifkan" : "mengaktifkan";

    if (
      !window.confirm(
        `Apakah Anda yakin ingin ${action} option "${option.label}"?`,
      )
    ) {
      return;
    }

    try {
      setActionLoading(option.id);

      if (option.isActive) {
        await deleteOption(option.id);
      } else {
        await updateOption(option.id, { isActive: true });
      }

      await refreshOptions();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Gagal memperbarui status option.",
      );
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Master Options</h1>
        <p className="mt-1 text-sm text-slate-500">
          Kelola data pilihan yang digunakan pada form dokumen.
        </p>
      </div>

      <InputWrapper
        title="Daftar Options"
        headerChildren={
          <NormalButton onClick={openAddModal} disabled={!selectedCategory}>
            <Plus size={16} />
            Tambah Option
          </NormalButton>
        }
      >
        {/* CATEGORY */}
        <div className="max-w-md">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Kategori Options
          </label>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            disabled={isLoadingCategories}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-500"
          >
            {isLoadingCategories && (
              <option value="">Memuat kategori...</option>
            )}

            {!isLoadingCategories && categories.length === 0 && (
              <option value="">Tidak ada kategori</option>
            )}

            {categories.map((category) => (
              <option key={category.id} value={category.code}>
                {category.name}
              </option>
            ))}
          </select>

          {currentCategory?.description && (
            <p className="mt-2 text-xs text-slate-500">
              {currentCategory.description}
            </p>
          )}
        </div>

        {/* ERROR */}
        {error && (
          <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-100 text-left text-slate-600">
                <th className="px-4 py-3">No.</th>
                <th className="px-4 py-3">Value</th>
                <th className="px-4 py-3">Label</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {isLoadingOptions ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Memuat data options...
                  </td>
                </tr>
              ) : options.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Belum ada option pada kategori ini.
                  </td>
                </tr>
              ) : (
                options.map((option, index) => (
                  <tr
                    key={option.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-4 py-3">{index + 1}</td>

                    <td className="px-4 py-3 font-medium text-slate-700">
                      {option.value}
                    </td>

                    <td className="px-4 py-3">{option.label}</td>

                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          option.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {option.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => openEditModal(option)}
                          className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title={
                            option.isActive ? "Nonaktifkan" : "Aktifkan kembali"
                          }
                          disabled={actionLoading === option.id}
                          onClick={() => handleToggleStatus(option)}
                          className={`rounded p-1.5 disabled:opacity-50 ${
                            option.isActive
                              ? "text-red-600 hover:bg-red-50"
                              : "text-green-600 hover:bg-green-50"
                          }`}
                        >
                          {option.isActive ? (
                            <Trash2 size={16} />
                          ) : (
                            <RotateCcw size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-500">Total: {options.length} option</p>
      </InputWrapper>

      {/* MODAL */}
      {isModalOpen && selectedCategory && (
        <ModalOption
          categoryCode={selectedCategory}
          option={selectedOption}
          onClose={() => setIsModalOpen(false)}
          onSuccess={refreshOptions}
        />
      )}
    </div>
  );
}
