"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getOptionCategories,
  getOptions,
  type OptionCategory,
  type MasterOption,
} from "@/app/services/options.service";

export function useOptionManagement() {
  const [categories, setCategories] = useState<OptionCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const [options, setOptions] = useState<MasterOption[]>([]);

  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOptions = useCallback(async (code: string) => {
    if (!code) return;

    try {
      setIsLoadingOptions(true);
      setError(null);

      const data = await getOptions(encodeURIComponent(code), false);

      setOptions(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengambil data options.",
      );
    } finally {
      setIsLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const data = await getOptionCategories();

        if (cancelled) return;

        setCategories(data);

        if (data.length > 0) {
          setSelectedCategory((current) => current || data[0].code);
        }
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Gagal mengambil kategori options.",
        );
      } finally {
        if (!cancelled) {
          setIsLoadingCategories(false);
        }
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedCategory) return;

    let cancelled = false;

    async function loadOptions() {
      try {
        setIsLoadingOptions(true);
        setError(null);

        const data = await getOptions(
          encodeURIComponent(selectedCategory),
          false,
        );

        if (!cancelled) {
          setOptions(data);
        }
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error ? err.message : "Gagal mengambil data options.",
        );
      } finally {
        if (!cancelled) {
          setIsLoadingOptions(false);
        }
      }
    }

    loadOptions();

    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  return {
    categories,
    selectedCategory,
    setSelectedCategory,
    options,
    setOptions,
    isLoadingCategories,
    isLoadingOptions,
    error,
    refreshOptions: () => fetchOptions(selectedCategory),
  };
}
