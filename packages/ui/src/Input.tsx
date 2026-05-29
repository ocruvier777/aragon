"use client";

import { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
}

export default function Input({
  label,
  error,
  icon,
  className = "",
  id,
  ...props
}: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-aragon-asphalt mb-1"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-aragon-silver">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          className={`w-full border border-aragon-silver rounded-md px-3 py-2.5 text-sm
            placeholder:text-aragon-silver
            focus:outline-none focus:ring-2 focus:ring-aragon-blue focus:border-aragon-blue
            disabled:bg-aragon-silver-light/50 disabled:cursor-not-allowed
            ${icon ? "pl-10" : ""}
            ${error ? "border-aragon-red focus:ring-aragon-red focus:border-aragon-red" : ""}
            ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-sm text-aragon-red">{error}</p>}
    </div>
  );
}
