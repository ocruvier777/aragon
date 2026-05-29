import Image from "next/image";

interface LogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  alt?: string;
}

const sizeMap = {
  sm: { width: 120, height: 40 },
  md: { width: 180, height: 60 },
  lg: { width: 260, height: 87 },
};

export default function Logo({
  variant = "light",
  size = "md",
  alt = "Aragón",
}: LogoProps) {
  const src = variant === "dark" ? "/logo-aragon-neg.png" : "/logo-aragon.png";
  const { width, height } = sizeMap[size];

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority
      className="object-contain"
    />
  );
}
