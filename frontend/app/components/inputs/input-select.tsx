"use client";

import { useId, useMemo, useState } from "react";
import { Rule, useFieldError } from "@/app/lib/validation";
import Error from "./error";
import { OptionType } from "@/app/types/option";

type InputSelectProps = {
  labelPosition?: "top" | "left";
  label?: string;
  value: string;
  options: OptionType[];
  onChange: (value: string) => void;
  rules?: Rule<string>[];
  error?: string;
  disabled?: boolean;
  allowCustom?: boolean;
  searchable?: boolean;
  onSearch?: (value: string) => void;
  loading?: boolean;
  minSearchLength?: number;
};

export default function InputSelect({
  labelPosition = "top",
  label,
  value,
  options,
  onChange,
  rules,
  error,
  disabled = false,
  allowCustom = false,
  searchable = false,
  onSearch,
  loading = false,
  minSearchLength = 3,
}: InputSelectProps) {
  const inputId = useId();
  const { error: err, onBlur: markTouched } = useFieldError(
    value,
    rules,
    error,
  );

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  const [queryDraft, setQueryDraft] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const query =
    queryDraft ?? selectedOption?.label ?? (allowCustom ? value : "");

  const filteredOptions = useMemo(() => {
    // Pada mode searchable, filtering dilakukan oleh backend.
    if (searchable) return options;

    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) return options;

    return options.filter(({ label, value: optionValue }) => {
      const optionText = `${label} ${optionValue}`.toLowerCase();
      return optionText.includes(normalizedQuery);
    });
  }, [options, query, searchable]);

  const exactOption = options.find(
    (option) => option.value === query.trim() || option.label === query.trim(),
  );

  function handleSelect(selectedValue: string) {
    onChange(selectedValue);
    setQueryDraft(null);
    setIsOpen(false);
  }

  function clearSelection() {
    onChange("");
    setQueryDraft(null);
    setIsOpen(false);
    onSearch?.("");
  }

  function selectCustomValue() {
    const customValue = query.trim();

    if (!allowCustom || !customValue) return false;

    if (exactOption) {
      handleSelect(exactOption.value);
    } else {
      handleSelect(customValue);
    }

    return true;
  }

  return (
    <div
      className={`w-full ${
        labelPosition === "left" ? "flex items-center gap-4 mb-4" : ""
      }`}
    >
      {label && (
        <label
          htmlFor={inputId}
          className={`block text-sm font-medium text-gray-700 ${
            labelPosition === "left" ? "w-1/3 shrink-0 mb-0" : "mb-2"
          }`}
        >
          {label}
        </label>
      )}

      <div className="relative w-full">
        <input
          id={inputId}
          aria-invalid={!!err}
          aria-describedby={err ? `${inputId}-error` : undefined}
          type="text"
          value={query}
          autoComplete="off"
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            window.setTimeout(() => {
              setQueryDraft(null);
              setIsOpen(false);
              markTouched();
            }, 150);
          }}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              query.trim() !== value &&
              selectCustomValue()
            ) {
              event.preventDefault();
            }
          }}
          onChange={(event) => {
            const nextValue = event.target.value;

            setQueryDraft(nextValue);
            setIsOpen(true);

            if (searchable) {
              onSearch?.(nextValue);
            }
          }}
          disabled={disabled}
          className={`w-full rounded-md border border-gray-300 bg-white px-3 py-2 pr-9 text-sm text-gray-900 outline-none transition focus:border-gray-500 focus:ring-1 focus:ring-gray-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed ${
            err ? "border-red-500" : "border-gray-300"
          }`}
        />

        {loading && (
          <span className="absolute inset-y-0 right-9 flex items-center text-xs text-gray-500">
            Mencari...
          </span>
        )}

        {err && (
          <div className="absolute -bottom-5 left-0">
            <Error id={inputId} err={label ? `${label} ${err}` : err} />
          </div>
        )}

        {query && !disabled && (
          <button
            type="button"
            aria-label={`Clear ${label ?? "input"}`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={clearSelection}
            className="absolute inset-y-0 right-3 flex items-center justify-center text-lg text-gray-500 transition hover:text-gray-700"
          >
            ×
          </button>
        )}

        {isOpen && (
          <ul className="absolute z-20 mt-1 max-h-52 w-full overflow-auto rounded-md border border-gray-200 bg-white shadow-lg">
            {searchable && query.trim().length < minSearchLength && (
              <li className="px-3 py-2 text-sm text-gray-500">
                Ketik minimal {minSearchLength} karakter untuk mencari
              </li>
            )}

            {searchable &&
              query.trim().length >= minSearchLength &&
              !loading &&
              filteredOptions.length === 0 && (
                <li className="px-3 py-2 text-sm text-gray-500">
                  Data tidak ditemukan
                </li>
              )}

            {loading && (
              <li className="px-3 py-2 text-sm text-gray-500">
                Memuat data...
              </li>
            )}

            {allowCustom && query.trim() && !exactOption && (
              <li className="border-b border-gray-100">
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={selectCustomValue}
                  className="w-full px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-50"
                >
                  Gunakan nama: {query.trim()}
                </button>
              </li>
            )}

            {filteredOptions.map((option) => (
              <li
                key={option.value}
                className="border-b border-gray-100 last:border-b-0"
              >
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSelect(option.value)}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-50"
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
