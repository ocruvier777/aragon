import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  padding?: "sm" | "md" | "lg";
  accent?: boolean;
  className?: string;
}

const paddingStyles = {
  sm: "p-3",
  md: "p-5",
  lg: "p-6",
};

export default function Card({
  children,
  padding = "md",
  accent = false,
  className = "",
}: CardProps) {
  return (
    <div
      className={`bg-white border border-aragon-silver-light rounded-lg shadow-sm
        ${accent ? "border-l-4 border-l-aragon-blue" : ""}
        ${paddingStyles[padding]}
        ${className}`}
    >
      {children}
    </div>
  );
}
