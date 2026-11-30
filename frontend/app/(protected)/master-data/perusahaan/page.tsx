"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { NormalButton } from "@/app/components/buttons";
import InputWrapper from "@/app/components/inputs/input-wrapper";

import ModalCompany from "@/app/components/master-data/modalCompany";

import { useCompanies } from "@/app/hooks/useCompanies";
import { CompanyType, deleteCompany } from "@/app/services/company.service";
import ModalUserConfirmation from "@/app/components/modalUserConfirmation";

export default function CompaniesPage() {
  const { filteredCompanies, search, isLoading, error, refetch } =
    useCompanies();

  const [selectedCompany, setSelectedCompany] = useState<CompanyType | null>(
    null,
  );

  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<CompanyType | null>(
    null,
  );

  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function handleCreate() {
    setSelectedCompany(null);
    setShowCompanyModal(true);
  }

  function handleEdit(company: CompanyType) {
    setSelectedCompany(company);
    setShowCompanyModal(true);
  }

  function handleCloseModal() {
    setShowCompanyModal(false);
    setSelectedCompany(null);
  }

  async function handleDelete() {
    if (!companyToDelete) return;

    try {
      setIsDeleting(true);
      setDeleteError(null);

      await deleteCompany(companyToDelete.id);
      await refetch();

      setCompanyToDelete(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Gagal menghapus perusahaan.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">
            Data Perusahaan
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola data perusahaan yang digunakan dalam dokumen impor dan
            ekspor.
          </p>
        </div>

        <NormalButton onClick={handleCreate}>
          <Plus size={16} />
          Tambah Perusahaan
        </NormalButton>
      </div>

      {/* Table */}
      <InputWrapper
        title="Daftar Perusahaan"
        headerChildren={
          <span className="text-sm text-gray-500">
            {filteredCompanies.length} perusahaan
          </span>
        }
      >
        {isLoading ? (
          <div className="py-10 text-center text-sm text-gray-500">
            Memuat data perusahaan...
          </div>
        ) : error ? (
          <div className="py-10 text-center text-sm text-red-600">
            {error}
            <div className="mt-3">
              <NormalButton onClick={() => refetch()}>Coba Lagi</NormalButton>
            </div>
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500">
            {search
              ? "Perusahaan tidak ditemukan."
              : "Belum ada data perusahaan."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-left text-gray-600">
                  <th className="px-4 py-3 font-medium">No.</th>
                  <th className="px-4 py-3 font-medium">Nama Perusahaan</th>
                  <th className="px-4 py-3 font-medium">Jenis Identitas</th>
                  <th className="px-4 py-3 font-medium">Nomor Identitas</th>
                  <th className="px-4 py-3 font-medium">Nomor API</th>
                  <th className="px-4 py-3 font-medium">Alamat</th>
                  <th className="px-4 py-3 text-center font-medium">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredCompanies.map((company, index) => (
                  <tr
                    key={company.id}
                    className="border-b last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 text-gray-500">{index + 1}</td>

                    <td className="px-4 py-3 font-medium text-gray-800">
                      {company.name}
                    </td>

                    <td className="px-4 py-3">{company.identityTypeCode}</td>

                    <td className="px-4 py-3">{company.identityNumber}</td>

                    <td className="px-4 py-3">{company.apiNumber || "-"}</td>

                    <td className="max-w-xs truncate px-4 py-3">
                      {company.address}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(company)}
                          title="Edit perusahaan"
                          className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setCompanyToDelete(company)}
                          title="Hapus perusahaan"
                          className="rounded-md p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </InputWrapper>

      {/* Modal Create / Edit */}
      {showCompanyModal && (
        <ModalCompany
          key={selectedCompany?.id ?? "new"}
          company={selectedCompany}
          onClose={handleCloseModal}
          onSuccess={refetch}
        />
      )}

      {/* Modal Delete Confirmation */}
      {companyToDelete && (
        <ModalUserConfirmation
          handleYes={handleDelete}
          handleNo={() => setCompanyToDelete(null)}
          isDanger
          title="Hapus Perusahaan"
          description={`Apakah Anda yakin ingin menghapus perusahaan ${companyToDelete.name}`}
        />
      )}
    </div>
  );
}
