"use client";

import { useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import { useHsCodes } from "@/app/hooks/useHsCode";
import { deleteHsCode, HsCodeType } from "@/app/services/hsCode.service";

import ModalHsCode from "@/app/components/master-data/modalHsCode";
import InputWrapper from "@/app/components/inputs/input-wrapper";
import { NormalButton } from "@/app/components/buttons";
import ModalUserConfirmation from "@/app/components/modalUserConfirmation";

export default function HsCodePage() {
  const {
    hsCodes,
    filteredHsCodes,
    search,
    setSearch,
    loading,
    error,
    refetch,
  } = useHsCodes();

  const [showModal, setShowModal] = useState(false);
  const [selectedHsCode, setSelectedHsCode] = useState<HsCodeType | null>(null);

  const [hsCodeToDelete, setHsCodeToDelete] = useState<HsCodeType | null>(null);

  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function handleAdd() {
    setSelectedHsCode(null);
    setShowModal(true);
  }

  function handleEdit(hsCode: HsCodeType) {
    setSelectedHsCode(hsCode);
    setShowModal(true);
  }

  async function handleDelete() {
    if (!hsCodeToDelete) return;

    try {
      setIsDeleting(true);
      setDeleteError(null);

      await deleteHsCode(hsCodeToDelete.code);

      setHsCodeToDelete(null);
      await refetch();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Gagal menghapus data HS Code.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Master Data HS Code</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola data pos tarif dan ketentuan HS Code.
          </p>
        </div>

        <NormalButton onClick={handleAdd}>
          <Plus size={16} />
          Tambah HS Code
        </NormalButton>
      </div>

      <InputWrapper title="Daftar HS Code">
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode atau uraian HS Code..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="overflow-x-auto">
            <table className="w-full min-w-275 text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">No.</th>
                  <th className="px-4 py-3 font-medium">Kode HS</th>
                  <th className="px-4 py-3 text-right font-medium">
                    Bea Masuk
                  </th>
                  <th className="px-4 py-3 text-right font-medium">PPN</th>
                  <th className="px-4 py-3 text-right font-medium">PPh</th>
                  <th className="px-4 py-3 font-medium">Restriksi Border</th>
                  <th className="px-4 py-3 font-medium">
                    Restriksi Post-Border
                  </th>
                  <th className="px-4 py-3 text-center font-medium">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      Memuat data HS Code...
                    </td>
                  </tr>
                ) : filteredHsCodes.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      {search
                        ? "HS Code tidak ditemukan."
                        : "Belum ada data HS Code."}
                    </td>
                  </tr>
                ) : (
                  filteredHsCodes.map((item, index) => (
                    <tr
                      key={item.code}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3">{index + 1}</td>

                      <td className="px-4 py-3 font-medium">{item.code}</td>

                      <td className="px-4 py-3 text-right">
                        {item.importDutyPercentage}%
                      </td>

                      <td className="px-4 py-3 text-right">
                        {item.vatPercentage}%
                      </td>

                      <td className="px-4 py-3 text-right">
                        {item.incomeTaxPercentage}%
                      </td>

                      <td className="max-w-[200px] px-4 py-3">
                        {item.borderRestriction || "-"}
                      </td>

                      <td className="max-w-[200px] px-4 py-3">
                        {item.postBorderRestriction || "-"}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            title="Edit HS Code"
                            className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null);
                              setHsCodeToDelete(item);
                            }}
                            title="Hapus HS Code"
                            className="rounded-md p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-gray-500">
            Menampilkan {filteredHsCodes.length} dari {hsCodes.length} HS Code.
          </p>
        </div>
      </InputWrapper>

      {showModal && (
        <ModalHsCode
          key={selectedHsCode?.code ?? "new"}
          hsCode={selectedHsCode}
          onClose={() => {
            setShowModal(false);
            setSelectedHsCode(null);
          }}
          onSuccess={refetch}
        />
      )}

      {hsCodeToDelete && (
        <ModalUserConfirmation
          handleYes={handleDelete}
          handleNo={() => setHsCodeToDelete(null)}
          isDanger
          title="Hapus HS Code"
          description={`Apakah Anda yakin ingin menghapus HS Code ${hsCodeToDelete.code}`}
        />
      )}
    </div>
  );
}
