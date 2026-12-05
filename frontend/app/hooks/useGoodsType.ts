"use client";

import { useCallback, useEffect, useState } from "react";
import { getGoodsTypes, GoodsTypeType } from "@/app/services/goodsType.service";
import type { OptionType } from "@/app/types/option";

const DEFAULT_LIMIT = 10;

export function useGoodsTypes() {
  const [goodsTypes, setGoodsTypes] = useState<GoodsTypeType[]>([]);

  const [search, setSearchState] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);

        const response = await getGoodsTypes(
          {
            page,
            limit,
            search,
          },
          signal,
        );

        if (!signal?.aborted) {
          const result = response.data;

          setGoodsTypes(result.data);
          setTotal(result.meta.total);
          setTotalPages(result.meta.totalPages);
          setError(null);
        }
      } catch (error) {
        if (signal?.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Gagal mengambil data tipe barang.",
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [page, limit, search],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      await fetchData(controller.signal);
    }

    loadData();

    return () => controller.abort();
  }, [fetchData]);

  const handleSearch = useCallback((value: string) => {
    setSearchState(value);
    setPage(1);
  }, []);

  const handleLimitChange = useCallback((value: number) => {
    setLimit(value);
    setPage(1);
  }, []);

  const goodsTypeOptions: OptionType[] = goodsTypes.map((item) => ({
    value: item.code,
    label: item.label,
  }));

  const refetch = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  return {
    goodsTypes,
    goodsTypeOptions,

    search,
    setSearch: handleSearch,

    page,
    setPage,

    limit,
    setLimit: handleLimitChange,

    total,
    totalPages,

    loading,
    error,
    refetch,
  };
}
