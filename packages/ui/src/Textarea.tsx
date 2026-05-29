"use client";

import { TextareaHTMLAttributes } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export default function Textarea({
  label,
  error,
  className = "",
  id,
  ...props
}: TextareaProps) {
  const textareaId = id || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-aragon-asphalt mb-1"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`w-full border border-aragon-silver rounded-md px-3 py-2.5 text-sm
          placeholder:text-aragon-silver
          focus:outline-none focus:ring-2 focus:ring-aragon-blue focus:border-aragon-blue
          disabled:bg-aragon-silver-light/50 disabled:cursor-not-allowed
          ${error ? "border-aragon-red focus:ring-aragon-red focus:border-aragon-red" : ""}
          ${className}`}
        rows={3}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-aragon-red">{error}</p>}
    </div>
  );
}
