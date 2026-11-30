"use client";

import { useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";

import { useSuppliers } from "@/app/hooks/useSupplier";
import { deleteSupplier, SupplierType } from "@/app/services/supplier.service";

import ModalSupplier from "@/app/components/master-data/modalSupplier";
import InputWrapper from "@/app/components/inputs/input-wrapper";
import { NormalButton } from "@/app/components/buttons";
import ModalUserConfirmation from "@/app/components/modalUserConfirmation";

export default function SuppliersPage() {
  const {
    suppliers,
    filteredSuppliers,
    search,
    setSearch,
    isLoading,
    error,
    refetch,
  } = useSuppliers();

  const [showModal, setShowModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierType | null>(
    null,
  );

  const [supplierToDelete, setSupplierToDelete] = useState<SupplierType | null>(
    null,
  );

  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function handleAdd() {
    setSelectedSupplier(null);
    setShowModal(true);
  }

  function handleEdit(supplier: SupplierType) {
    setSelectedSupplier(supplier);
    setShowModal(true);
  }

  async function handleDelete() {
    if (!supplierToDelete) return;

    try {
      setIsDeleting(true);
      setDeleteError(null);

      await deleteSupplier(supplierToDelete.id);
      setSupplierToDelete(null);

      await refetch();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Gagal menghapus data supplier.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Master Data Supplier</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola data supplier perusahaan.
          </p>
        </div>

        <NormalButton onClick={handleAdd}>
          <Plus size={16} />
          Tambah Supplier
        </NormalButton>
      </div>

      <InputWrapper title="Daftar Supplier">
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
              placeholder="Cari nama supplier..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="overflow-x-auto">
            <table className="w-full min-w-175 text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-500">
                  <th className="px-4 py-3 font-medium">No.</th>
                  <th className="px-4 py-3 font-medium">Nama Supplier</th>
                  <th className="px-4 py-3 font-medium">Alamat</th>
                  <th className="px-4 py-3 font-medium">Negara</th>
                  <th className="px-4 py-3 text-center font-medium">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      Memuat data supplier...
                    </td>
                  </tr>
                ) : filteredSuppliers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      {search
                        ? "Supplier tidak ditemukan."
                        : "Belum ada data supplier."}
                    </td>
                  </tr>
                ) : (
                  filteredSuppliers.map((supplier, index) => (
                    <tr
                      key={supplier.id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="px-4 py-3">{index + 1}</td>

                      <td className="px-4 py-3 font-medium">{supplier.name}</td>

                      <td className="px-4 py-3">{supplier.address}</td>

                      <td className="px-4 py-3">{supplier.countryCode}</td>

                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(supplier)}
                            title="Edit supplier"
                            className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null);
                              setSupplierToDelete(supplier);
                            }}
                            title="Hapus supplier"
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
            Menampilkan {filteredSuppliers.length} dari {suppliers.length}{" "}
            supplier.
          </p>
        </div>
      </InputWrapper>

      {showModal && (
        <ModalSupplier
          key={selectedSupplier?.id ?? "new"}
          supplier={selectedSupplier}
          onClose={() => {
            setShowModal(false);
            setSelectedSupplier(null);
          }}
          onSuccess={refetch}
        />
      )}

      {supplierToDelete && (
        <ModalUserConfirmation
          handleYes={handleDelete}
          handleNo={() => setSupplierToDelete(null)}
          isDanger
          title="Hapus Perusahaan"
          description={`Apakah Anda yakin ingin menghapus perusahaan ${supplierToDelete.name}`}
        />
      )}
    </div>
  );
}
