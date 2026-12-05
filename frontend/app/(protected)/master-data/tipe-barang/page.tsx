"use client";

import { useState } from "react";

import { useGoodsTypes } from "@/app/hooks/useGoodsType";
import {
  deleteGoodsType,
  GoodsTypeType,
} from "@/app/services/goodsType.service";

import ModalGoodsType from "@/app/components/master-data/modalGoodsType";
import InputWrapper from "@/app/components/inputs/input-wrapper";
import { NormalButton } from "@/app/components/buttons";
import { Pencil, Trash2 } from "lucide-react";

export default function GoodsTypePage() {
  const {
    goodsTypes,
    search,
    setSearch,
    page,
    setPage,
    limit,
    setLimit,
    total,
    totalPages,
    loading,
    error,
    refetch,
  } = useGoodsTypes();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGoodsType, setSelectedGoodsType] =
    useState<GoodsTypeType | null>(null);

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);

  function handleAdd() {
    setSelectedGoodsType(null);
    setIsModalOpen(true);
  }

  function handleEdit(item: GoodsTypeType) {
    setSelectedGoodsType(item);
    setIsModalOpen(true);
  }

  async function handleDelete(item: GoodsTypeType) {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus tipe barang "${item.label}"?`,
    );

    if (!confirmed) return;

    try {
      setDeletingCode(item.code);
      setDeleteError(null);

      await deleteGoodsType(item.code);

      if (goodsTypes.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await refetch();
      }
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "Gagal menghapus tipe barang.",
      );
    } finally {
      setDeletingCode(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Master Data Tipe Barang</h1>

        <NormalButton onClick={handleAdd}>Tambah Tipe Barang</NormalButton>
      </div>

      <InputWrapper title="Daftar Tipe Barang">
        <div className="flex flex-col gap-4">
          {/* Search dan jumlah data */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode, nama, atau HS Code..."
              className="w-full rounded-md border px-3 py-2 text-sm md:w-80"
            />

            <div className="flex items-center gap-2 text-sm">
              <span>Tampilkan</span>

              <select
                value={limit}
                onChange={(event) => setLimit(Number(event.target.value))}
                className="rounded-md border px-2 py-2"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>

              <span>data</span>
            </div>
          </div>

          {deleteError && <p className="text-sm text-red-500">{deleteError}</p>}

          {error && <p className="text-sm text-red-500">{error}</p>}

          {/* Tabel */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-left">
                  <th className="whitespace-nowrap px-4 py-3">No.</th>
                  <th className="whitespace-nowrap px-4 py-3">
                    Kode Tipe Barang
                  </th>
                  <th className="whitespace-nowrap px-4 py-3">
                    Nama Tipe Barang
                  </th>
                  <th className="whitespace-nowrap px-4 py-3">HS Code</th>
                  <th className="whitespace-nowrap px-4 py-3">Nama HS Code</th>
                  <th className="whitespace-nowrap px-4 py-3 text-center">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center">
                      Memuat data...
                    </td>
                  </tr>
                ) : goodsTypes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center">
                      Data tipe barang tidak ditemukan.
                    </td>
                  </tr>
                ) : (
                  goodsTypes.map((item, index) => (
                    <tr key={item.code} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">
                        {(page - 1) * limit + index + 1}
                      </td>

                      <td className="px-4 py-3">{item.code}</td>

                      <td className="px-4 py-3">{item.label}</td>

                      <td className="px-4 py-3">{item.hsCode.code}</td>

                      <td className="px-4 py-3">{item.hsCode.label}</td>

                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            title="Edit supplier"
                            className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handleDelete(item);
                            }}
                            title="Hapus"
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

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              {total === 0
                ? "Tidak ada data"
                : `Menampilkan ${(page - 1) * limit + 1}–${Math.min(
                    page * limit,
                    total,
                  )} dari ${total} data`}
            </p>

            <div className="flex items-center gap-2">
              <NormalButton
                variant="inverted"
                disabled={page <= 1 || loading}
                onClick={() => setPage(page - 1)}
              >
                Sebelumnya
              </NormalButton>

              <span className="whitespace-nowrap text-sm">
                Halaman {page} dari {totalPages || 1}
              </span>

              <NormalButton
                variant="inverted"
                disabled={page >= totalPages || loading || totalPages === 0}
                onClick={() => setPage(page + 1)}
              >
                Berikutnya
              </NormalButton>
            </div>
          </div>
        </div>
      </InputWrapper>

      {/* Modal */}
      {isModalOpen && (
        <ModalGoodsType
          key={selectedGoodsType?.code ?? "new"}
          data={selectedGoodsType}
          onClose={() => setIsModalOpen(false)}
          onSuccess={refetch}
        />
      )}
    </div>
  );
}
