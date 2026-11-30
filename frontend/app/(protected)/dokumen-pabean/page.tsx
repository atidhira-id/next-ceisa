"use client";
import { useState } from "react";
import DocumentHeader from "@/app/components/dokumen-pabean/documentHeader";
import ModalNewDraft from "@/app/components/dokumen-pabean/modalNewDraft";
import DocumentTable from "@/app/components/dokumen-pabean/documentTable";

export default function DokumenPabeanPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  return (
    <div>
      <DocumentHeader onAddDocument={() => setIsModalOpen(true)} />

      <DocumentTable />

      {isModalOpen && (
        <ModalNewDraft onCloseModal={() => setIsModalOpen(false)} />
      )}
    </div>
  );
}
