"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getGoodsTypes, GoodsTypeType } from "@/app/services/goodsType.service";
import type { OptionType } from "@/app/types/option";

let goodsTypesCache: GoodsTypeType[] | null = null;

export function useGoodsTypes() {
  const [goodsTypes, setGoodsTypes] = useState<GoodsTypeType[]>(
    () => goodsTypesCache ?? [],
  );
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(() => goodsTypesCache === null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await getGoodsTypes(signal);

      if (!signal?.aborted) {
        goodsTypesCache = response.data;
        setGoodsTypes(response.data);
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
  }, []);

  useEffect(() => {
    if (goodsTypesCache !== null) return;

    const controller = new AbortController();

    async function loadData() {
      await fetchData(controller.signal);
    }

    loadData();

    return () => controller.abort();
  }, [fetchData]);

  const filteredGoodsTypes = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return goodsTypes;

    return goodsTypes.filter(
      (item) =>
        item.code.toLowerCase().includes(keyword) ||
        item.label.toLowerCase().includes(keyword) ||
        item.hsCode.code.toLowerCase().includes(keyword) ||
        item.hsCode.label.toLowerCase().includes(keyword),
    );
  }, [goodsTypes, search]);

  const goodsTypeOptions: OptionType[] = goodsTypes.map((item) => ({
    value: item.code,
    label: item.label,
  }));

  const refetch = useCallback(async () => {
    setLoading(true);
    await fetchData();
  }, [fetchData]);

  return {
    goodsTypes,
    filteredGoodsTypes,
    goodsTypeOptions,
    search,
    setSearch,
    loading,
    error,
    refetch,
  };
}
