"use client";

import { SelectHTMLAttributes } from "react";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
}

export default function Select({
  label,
  options,
  error,
  className = "",
  id,
  ...props
}: SelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-aragon-asphalt mb-1"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full border border-aragon-silver rounded-md px-3 py-2.5 text-sm
          bg-white
          focus:outline-none focus:ring-2 focus:ring-aragon-blue focus:border-aragon-blue
          disabled:bg-aragon-silver-light/50 disabled:cursor-not-allowed
          ${error ? "border-aragon-red" : ""}
          ${className}`}
        {...props}
      >
        <option value="">Seleccionar...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-aragon-red">{error}</p>}
    </div>
  );
}
