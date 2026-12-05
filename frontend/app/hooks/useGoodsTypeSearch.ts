"use client";

import { useEffect, useState } from "react";
import { getGoodsTypes, GoodsTypeType } from "@/app/services/goodsType.service";
import type { OptionType } from "@/app/types/option";

export function useGoodsTypeSearch() {
  const [search, setSearch] = useState("");
  const [goodsTypes, setGoodsTypes] = useState<GoodsTypeType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const keyword = search.trim();

    // Jangan mencari jika kurang dari 3 karakter.
    if (keyword.length < 3) return;

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await getGoodsTypes(
          {
            page: 1,
            limit: 10,
            search: keyword,
          },
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setGoodsTypes(response.data.data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error instanceof Error
              ? error.message
              : "Gagal mencari tipe barang.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const goodsTypeOptions: OptionType[] =
    search.trim().length >= 3
      ? goodsTypes.map((item) => ({
          value: item.code,
          label: `${item.code} - ${item.label}`,
        }))
      : [];

  return {
    search,
    setSearch,
    goodsTypes,
    goodsTypeOptions,
    loading,
    error,
  };
}
