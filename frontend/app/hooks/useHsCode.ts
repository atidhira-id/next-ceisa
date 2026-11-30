"use client";

import { useCallback, useEffect, useState } from "react";
import { getHsCodes, HsCodeType } from "@/app/services/hsCode.service";
import type { OptionType } from "@/app/types/option";

let hsCodesCache: HsCodeType[] | null = null;

export function useHsCodes() {
  const [hsCodes, setHsCodes] = useState<HsCodeType[]>(
    () => hsCodesCache ?? [],
  );
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(() => hsCodesCache === null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await getHsCodes(signal);

      if (!signal?.aborted) {
        hsCodesCache = response.data;
        setHsCodes(response.data);
        setError(null);
      }
    } catch (error) {
      if (signal?.aborted) return;

      setError(
        error instanceof Error
          ? error.message
          : "Gagal mengambil data HS Code.",
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (hsCodesCache !== null) return;

    const controller = new AbortController();

    async function loadData() {
      await fetchData(controller.signal);
    }

    loadData();

    return () => controller.abort();
  }, [fetchData]);

  const filteredHsCodes = hsCodes.filter((item) => {
    const keyword = search.toLowerCase().trim();

    return (
      item.code.toLowerCase().includes(keyword) ||
      item.label.toLowerCase().includes(keyword)
    );
  });

  const hsCodeOptions: OptionType[] = hsCodes.map((item) => ({
    value: item.code,
    label: item.label,
  }));

  const refetch = useCallback(async () => {
    setLoading(true);
    await fetchData();
  }, [fetchData]);

  return {
    hsCodes,
    filteredHsCodes,
    hsCodeOptions,
    search,
    setSearch,
    loading,
    error,
    refetch,
  };
}
